import mongoose from 'mongoose';
import propertyRepository from './property.repository';
import { IProperty, IPropertyFilters } from './property.types';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import ApiError from '../../utils/api-error';
import cloudinaryService from '../../services/cloudinary.service';

class PropertyService {
  async createProperty(
    ownerId: string,
    propertyData: Partial<IProperty>,
    images?: Express.Multer.File[],
  ) {
    let imageUrls: string[] = [];

    if (images && images.length > 0) {
      imageUrls = await cloudinaryService.uploadImages(images);
    }

    const property = await propertyRepository.create({
      ...propertyData,
      owner: new mongoose.Types.ObjectId(ownerId),
      images: imageUrls,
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
    propertyData: Partial<IProperty>,
    images?: Express.Multer.File[],
  ) {
    const existingProperty = await propertyRepository.findByIdAndOwner(id, ownerId);

    if (!existingProperty) {
      throw ApiError.notFound('Property not found or you do not have permission to update it');
    }

    let imageUrls = existingProperty.images;

    if (images && images.length > 0) {
      imageUrls = await cloudinaryService.uploadImages(images);
    }

    const updatedProperty = await propertyRepository.update(id, ownerId, {
      ...propertyData,
      images: imageUrls,
    });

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
