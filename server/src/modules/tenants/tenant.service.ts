import mongoose from 'mongoose';
import Tenant from './tenant.model';
import Property from '../properties/property.model';
import Unit from '../units/unit.model';
import { ITenant } from './tenant.types';
import ApiError from '../../utils/api-error';

class TenantService {
  async createTenant(ownerId: string, tenantData: Partial<ITenant>) {
    const { property, unit } = tenantData;

    // Verify the property belongs to the logged-in user
    const propertyDoc = await Property.findOne({
      _id: new mongoose.Types.ObjectId(property as unknown as string),
      owner: new mongoose.Types.ObjectId(ownerId),
    });

    if (!propertyDoc) {
      throw ApiError.notFound('Property not found or you do not have permission to add tenants to it');
    }

    // Verify the unit belongs to the property and is vacant
    const unitDoc = await Unit.findOne({
      _id: new mongoose.Types.ObjectId(unit as unknown as string),
      property: new mongoose.Types.ObjectId(property as unknown as string),
    });

    if (!unitDoc) {
      throw ApiError.notFound('Unit not found');
    }

    if (unitDoc.status !== 'vacant') {
      throw ApiError.badRequest('Unit is not vacant');
    }

    // Create the tenant
    const tenant = await Tenant.create({
      ...tenantData,
      owner: new mongoose.Types.ObjectId(ownerId),
    });

    // Update the unit to occupied and set tenant reference
    await Unit.findByIdAndUpdate(unit, {
      status: 'occupied',
      tenant: tenant._id,
    });

    return tenant;
  }

  async getTenantsByOwner(ownerId: string) {
    const tenants = await Tenant.find({ owner: new mongoose.Types.ObjectId(ownerId) })
      .populate('property', 'title')
      .populate('unit', 'name')
      .sort({ createdAt: -1 });

    return tenants;
  }

  async getTenantById(id: string, ownerId: string) {
    const tenant = await Tenant.findOne({
      _id: new mongoose.Types.ObjectId(id),
      owner: new mongoose.Types.ObjectId(ownerId),
    })
      .populate('property')
      .populate('unit');

    if (!tenant) {
      throw ApiError.notFound('Tenant not found');
    }

    return tenant;
  }

  async updateTenant(id: string, ownerId: string, tenantData: Partial<ITenant>) {
    // Find existing tenant
    const existingTenant = await Tenant.findOne({
      _id: new mongoose.Types.ObjectId(id),
      owner: new mongoose.Types.ObjectId(ownerId),
    });

    if (!existingTenant) {
      throw ApiError.notFound('Tenant not found');
    }

    const { property, unit } = tenantData;
    const oldPropertyId = String(existingTenant.property);
    const oldUnitId = String(existingTenant.unit);

    // Check if property is changing
    if (property && property.toString() !== oldPropertyId) {
      // Verify new property belongs to owner
      const newProperty = await Property.findOne({
        _id: new mongoose.Types.ObjectId(property as unknown as string),
        owner: new mongoose.Types.ObjectId(ownerId),
      });

      if (!newProperty) {
        throw ApiError.notFound('New property not found or you do not have permission');
      }

      // If unit is also changing
      if (unit && unit.toString() !== oldUnitId) {
        // Verify new unit belongs to new property and is vacant
        const newUnit = await Unit.findOne({
          _id: new mongoose.Types.ObjectId(unit as unknown as string),
          property: new mongoose.Types.ObjectId(property as unknown as string),
        });

        if (!newUnit) {
          throw ApiError.notFound('Unit not found in the new property');
        }

        if (newUnit.status !== 'vacant') {
          throw ApiError.badRequest('New unit is not vacant');
        }

        // Set old unit back to vacant and remove tenant
        await Unit.findByIdAndUpdate(oldUnitId, {
          status: 'vacant',
          tenant: null,
        });

        // Set new unit to occupied and add tenant
        await Unit.findByIdAndUpdate(unit, {
          status: 'occupied',
          tenant: existingTenant._id,
        });
      } else {
        // Property changed but unit not specified - error
        throw ApiError.badRequest('When changing property, a new unit must be specified');
      }
    } else if (unit && unit.toString() !== oldUnitId) {
      // Only unit is changing (same property)
      // Verify new unit belongs to the same property and is vacant
      const newUnit = await Unit.findOne({
        _id: new mongoose.Types.ObjectId(unit as unknown as string),
        property: existingTenant.property,
      });

      if (!newUnit) {
        throw ApiError.notFound('Unit not found in this property');
      }

      if (newUnit.status !== 'vacant') {
        throw ApiError.badRequest('New unit is not vacant');
      }

      // Set old unit back to vacant and remove tenant
      await Unit.findByIdAndUpdate(oldUnitId, {
        status: 'vacant',
        tenant: null,
      });

      // Set new unit to occupied and add tenant
      await Unit.findByIdAndUpdate(unit, {
        status: 'occupied',
        tenant: existingTenant._id,
      });
    }

    // Update the tenant
    const updatedTenant = await Tenant.findByIdAndUpdate(
      id,
      { $set: tenantData },
      { new: true, runValidators: true }
    )
      .populate('property')
      .populate('unit');

    return updatedTenant;
  }

  async deleteTenant(id: string, ownerId: string) {
    // Find the tenant
    const tenant = await Tenant.findOne({
      _id: new mongoose.Types.ObjectId(id),
      owner: new mongoose.Types.ObjectId(ownerId),
    });

    if (!tenant) {
      throw ApiError.notFound('Tenant not found');
    }

    // Set the associated unit back to vacant and remove tenant
    await Unit.findByIdAndUpdate(tenant.unit, {
      status: 'vacant',
      tenant: null,
    });

    // Delete the tenant
    await Tenant.findByIdAndDelete(id);
  }
}

export const tenantService = new TenantService();
export default tenantService;
