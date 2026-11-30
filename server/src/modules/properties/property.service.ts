import mongoose from 'mongoose';
import propertyRepository from './property.repository';
import { IProperty, IPropertyFilters } from './property.types';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import ApiError from '../../utils/api-error';
import cloudinaryService from '../../services/cloudinary.service';
import logger from '../../utils/logger';
import Unit from '../units/unit.model';
import Tenant from '../tenants/tenant.model';
import unitRepository from '../units/unit.repository';
import applicationRepository from '../applications/application.repository';
import { AuthenticatedUser } from '../../middleware/auth.middleware';

class PropertyService {
  async createProperty(
    ownerId: string,
    propertyData: Partial<IProperty>,
  ) {
    const property = await propertyRepository.create({
      ...propertyData,
      owner: new mongoose.Types.ObjectId(ownerId),
    });

    // Auto-create units based on totalUnits
    const totalUnits = propertyData.totalUnits || 0;
    if (totalUnits > 0) {
      const unitsToCreate = [];
      for (let i = 1; i <= totalUnits; i++) {
        unitsToCreate.push({
          name: `Unit ${i}`,
          status: 'vacant',
          property: property._id,
        });
      }
      await Unit.insertMany(unitsToCreate);
    }

    return property;
  }

  async getMyProperties(ownerId: string, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const { data, total } = await propertyRepository.findAll(
      { owner: new mongoose.Types.ObjectId(ownerId) },
      skip,
      limit,
    );

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  async getPublicProperties(filters: IPropertyFilters, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const filter = propertyRepository.buildFilter({
      ...filters,
      isAvailable: true,
    });

    const { data, total } = await propertyRepository.findAll(filter, skip, limit);

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  async getPropertyById(id: string) {
    const property = await propertyRepository.findById(id);

    if (!property) {
      throw ApiError.notFound('Property not found');
    }

    return property;
  }

  async updateProperty(
    id: string,
    user: AuthenticatedUser,
    propertyData: Partial<IProperty> & { removedImages?: string[] },
  ) {
    logger.info(`Update property called with removedImages:`, propertyData.removedImages);

    const existingProperty = await propertyRepository.findManageable(id, user);

    if (!existingProperty) {
      throw ApiError.notFound('Property not found or you do not have permission to update it');
    }

    const { removedImages, ...restData } = propertyData;

    // Delete removed images from Cloudinary
    if (removedImages && removedImages.length > 0) {
      logger.info(`Deleting ${removedImages.length} removed images from Cloudinary`);
      await cloudinaryService.deleteImages(removedImages);
    } else {
      logger.info('No removedImages to delete');
    }

    // If new images are provided and no removedImages specified (backward compat),
    // delete all old images from Cloudinary
    if (propertyData.images && propertyData.images.length > 0 &&
        existingProperty.images.length > 0 &&
        (!removedImages || removedImages.length === 0)) {
      await cloudinaryService.deleteImages(existingProperty.images);
    }

    // Handle totalUnits changes
    const currentTotalUnits = existingProperty.totalUnits || 0;
    const newTotalUnits = restData.totalUnits !== undefined ? restData.totalUnits : currentTotalUnits;

    if (newTotalUnits > currentTotalUnits) {
      // Create additional units
      const unitsToCreate = [];
      for (let i = currentTotalUnits + 1; i <= newTotalUnits; i++) {
        unitsToCreate.push({
          name: `Unit ${i}`,
          status: 'vacant',
          property: existingProperty._id,
        });
      }
      await Unit.insertMany(unitsToCreate);
    } else if (newTotalUnits < currentTotalUnits) {
      // Check if any units to be deleted are occupied
      const unitsToDelete = await Unit.find({
        property: existingProperty._id,
        name: { $in: Array.from({ length: currentTotalUnits - newTotalUnits }, (_, i) => `Unit ${newTotalUnits + i + 1}`) },
      });

      const occupiedUnits = unitsToDelete.filter((u) => u.status === 'occupied');
      if (occupiedUnits.length > 0) {
        throw ApiError.badRequest('Cannot reduce total units — some units in that range are occupied.');
      }

      // Delete vacant units from the end
      await Unit.deleteMany({
        property: existingProperty._id,
        name: { $in: Array.from({ length: currentTotalUnits - newTotalUnits }, (_, i) => `Unit ${newTotalUnits + i + 1}`) },
      });
    }

    const updatedProperty = await propertyRepository.update(id, user, restData);

    return updatedProperty;
  }

  async deleteProperty(id: string, user: AuthenticatedUser) {
    const existingProperty = await propertyRepository.findManageable(id, user);

    if (!existingProperty) {
      throw ApiError.notFound('Property not found or you do not have permission to delete it');
    }

    // Tenant records carry rent and payment history, so they must be removed first
    if (await Tenant.exists({ property: existingProperty._id })) {
      throw ApiError.badRequest(
        'This property has tenants. Remove its tenants before deleting the property.',
      );
    }

    const propertyId = existingProperty._id as mongoose.Types.ObjectId;
    const units = await unitRepository.findAll({ property: propertyId });

    await propertyRepository.delete(id, user);
    await unitRepository.deleteByProperty(propertyId);
    await applicationRepository.rejectPendingForProperty(
      propertyId,
      'This property is no longer listed',
    );

    // Files last, once the records are gone
    await cloudinaryService.deleteMedia(units.flatMap((unit) => unit.media));
    await cloudinaryService.deleteImages(existingProperty.images);
  }
}

export const propertyService = new PropertyService();
export default propertyService;
