import mongoose from 'mongoose';
import propertyRepository from './property.repository';
import { IProperty, IPropertyFilters } from './property.types';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import ApiError from '../../utils/api-error';
import cloudinaryService from '../../services/cloudinary.service';
import logger from '../../utils/logger';

class PropertyService {
  async createProperty(
    ownerId: string,
    propertyData: Partial<IProperty>,
  ) {
    const property = await propertyRepository.create({
      ...propertyData,
      owner: new mongoose.Types.ObjectId(ownerId),
    });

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
    ownerId: string,
    propertyData: Partial<IProperty> & { removedImages?: string[] },
  ) {
    logger.info(`Update property called with removedImages:`, propertyData.removedImages);

    const existingProperty = await propertyRepository.findByIdAndOwner(id, ownerId);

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

    const updatedProperty = await propertyRepository.update(id, ownerId, restData);

    return updatedProperty;
  }

  async deleteProperty(id: string, ownerId: string) {
    const existingProperty = await propertyRepository.findByIdAndOwner(id, ownerId);

    if (!existingProperty) {
      throw ApiError.notFound('Property not found or you do not have permission to delete it');
    }

    await propertyRepository.delete(id, ownerId);
  }
}

export const propertyService = new PropertyService();
export default propertyService;
