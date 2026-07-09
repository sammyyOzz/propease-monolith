import mongoose from 'mongoose';
import unitRepository from './unit.repository';
import propertyRepository from '../properties/property.repository';
import { IUnit, IUnitFilters } from './unit.types';
import ApiError from '../../utils/api-error';

class UnitService {
  async createUnit(ownerId: string, unitData: Partial<IUnit> & { propertyId: string }) {
    const { propertyId, ...restData } = unitData;

    // Verify the property exists and belongs to the logged-in user
    const property = await propertyRepository.findByIdAndOwner(propertyId, ownerId);

    if (!property) {
      throw ApiError.notFound('Property not found or you do not have permission to add units to it');
    }

    const unit = await unitRepository.create({
      ...restData,
      property: new mongoose.Types.ObjectId(propertyId),
    });

    return unit;
  }

  async getUnitsByProperty(ownerId: string, filters: IUnitFilters) {
    const { propertyId } = filters;

    if (!propertyId) {
      throw ApiError.badRequest('propertyId is required');
    }

    // Verify the property exists and belongs to the logged-in user
    const property = await propertyRepository.findByIdAndOwner(propertyId, ownerId);

    if (!property) {
      throw ApiError.notFound('Property not found or you do not have permission to view its units');
    }

    const filter = unitRepository.buildFilter(filters);
    const units = await unitRepository.findAll(filter);

    return units;
  }

  async getVacantUnitsByProperty(ownerId: string, propertyId: string) {
    if (!propertyId) {
      throw ApiError.badRequest('propertyId is required');
    }

    // Verify the property exists and belongs to the logged-in user
    const property = await propertyRepository.findByIdAndOwner(propertyId, ownerId);

    if (!property) {
      throw ApiError.notFound('Property not found or you do not have permission to view its units');
    }

    const filter = unitRepository.buildFilter({ propertyId, status: 'vacant' });
    const units = await unitRepository.findAll(filter);

    return units;
  }

  async updateUnit(id: string, ownerId: string, unitData: Partial<IUnit>) {
    // First, find the unit and verify ownership via property
    const unit = await unitRepository.findById(id);

    if (!unit) {
      throw ApiError.notFound('Unit not found');
    }

    // Check if the property belongs to the owner
    const property = await propertyRepository.findByIdAndOwner(
      (unit.property as any)._id || unit.property,
      ownerId
    );

    if (!property) {
      throw ApiError.forbidden('You do not have permission to update this unit');
    }

    const updatedUnit = await unitRepository.update(id, unitData);

    return updatedUnit;
  }

  async deleteUnit(id: string, ownerId: string) {
    // First, find the unit and verify ownership via property
    const unit = await unitRepository.findById(id);

    if (!unit) {
      throw ApiError.notFound('Unit not found');
    }

    // Check if the unit is occupied
    if (unit.status === 'occupied') {
      throw ApiError.badRequest(
        'This unit cannot be deleted because it has an active tenant. Remove the tenant first.'
      );
    }

    // Check if the property belongs to the owner
    const property = await propertyRepository.findByIdAndOwner(
      (unit.property as any)._id || unit.property,
      ownerId
    );

    if (!property) {
      throw ApiError.forbidden('You do not have permission to delete this unit');
    }

    await unitRepository.delete(id);
  }
}

export const unitService = new UnitService();
export default unitService;
