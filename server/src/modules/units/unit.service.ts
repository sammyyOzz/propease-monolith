import mongoose from 'mongoose';
import unitRepository from './unit.repository';
import propertyRepository from '../properties/property.repository';
import { effectiveAnnualRent, IUnit, IUnitDocument, IUnitFilters } from './unit.types';
import ApiError from '../../utils/api-error';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import cloudinaryService from '../../services/cloudinary.service';
import { findRemovedMedia } from '../../utils/media.schema';
import { UserRoles } from '../users/user.types';

/** The service charge funds PropEase's facility management, so only admins set it. */
const assertCanSetServiceCharge = (user: AuthenticatedUser, data: Partial<IUnit>) => {
  if (data.annualServiceCharge !== undefined && user.role !== UserRoles.ADMIN) {
    throw ApiError.forbidden('Only PropEase admins can set the service charge');
  }
};

/** Units as sent to clients: each with the rent that actually applies to it. */
const withEffectiveRent = (units: IUnitDocument[], property: { price?: number }) =>
  units.map((unit) => ({
    ...unit.toObject(),
    effectiveAnnualRent: effectiveAnnualRent(unit, property),
  }));

class UnitService {
  async createUnit(user: AuthenticatedUser, unitData: Partial<IUnit> & { propertyId: string }) {
    assertCanSetServiceCharge(user, unitData);

    const { propertyId, ...restData } = unitData;

    // Verify the property exists and belongs to the logged-in user
    const property = await propertyRepository.findManageable(propertyId, user);

    if (!property) {
      throw ApiError.notFound('Property not found or you do not have permission to add units to it');
    }

    const unit = await unitRepository.create({
      ...restData,
      property: new mongoose.Types.ObjectId(propertyId),
    });

    return unit;
  }

  async getUnitsByProperty(user: AuthenticatedUser, filters: IUnitFilters) {
    const { propertyId } = filters;

    if (!propertyId) {
      throw ApiError.badRequest('propertyId is required');
    }

    // Verify the property exists and belongs to the logged-in user
    const property = await propertyRepository.findManageable(propertyId, user);

    if (!property) {
      throw ApiError.notFound('Property not found or you do not have permission to view its units');
    }

    const filter = unitRepository.buildFilter(filters);
    const units = await unitRepository.findAll(filter);

    return withEffectiveRent(units, property);
  }

  async getVacantUnitsByProperty(user: AuthenticatedUser, propertyId: string) {
    if (!propertyId) {
      throw ApiError.badRequest('propertyId is required');
    }

    // Verify the property exists and belongs to the logged-in user
    const property = await propertyRepository.findManageable(propertyId, user);

    if (!property) {
      throw ApiError.notFound('Property not found or you do not have permission to view its units');
    }

    const filter = unitRepository.buildFilter({ propertyId, status: 'vacant' });
    const units = await unitRepository.findAll(filter);

    return withEffectiveRent(units, property);
  }

  /** Public: vacant units of a listed property, for prospective tenants. */
  async getAvailableUnits(propertyId: string) {
    const property = await propertyRepository.findById(propertyId);

    if (!property || !property.isAvailable) {
      throw ApiError.notFound('Property not found');
    }

    const units = await unitRepository.findPublic(
      unitRepository.buildFilter({ propertyId, status: 'vacant' }),
    );

    return withEffectiveRent(units, property);
  }

  async updateUnit(id: string, user: AuthenticatedUser, unitData: Partial<IUnit>) {
    assertCanSetServiceCharge(user, unitData);

    // First, find the unit and verify ownership via property
    const unit = await unitRepository.findById(id);

    if (!unit) {
      throw ApiError.notFound('Unit not found');
    }

    // Check if the property belongs to the owner
    const property = await propertyRepository.findManageable(
      (unit.property as any)._id || unit.property,
      user
    );

    if (!property) {
      throw ApiError.forbidden('You do not have permission to update this unit');
    }

    const updatedUnit = await unitRepository.update(id, unitData);

    if (unitData.media) {
      await cloudinaryService.deleteMedia(findRemovedMedia(unit.media, unitData.media));
    }

    return updatedUnit;
  }

  async deleteUnit(id: string, user: AuthenticatedUser) {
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
    const property = await propertyRepository.findManageable(
      (unit.property as any)._id || unit.property,
      user
    );

    if (!property) {
      throw ApiError.forbidden('You do not have permission to delete this unit');
    }

    await unitRepository.delete(id);
    await cloudinaryService.deleteMedia(unit.media);
  }
}

export const unitService = new UnitService();
export default unitService;
