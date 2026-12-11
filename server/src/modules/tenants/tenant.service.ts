import mongoose from 'mongoose';
import Tenant from './tenant.model';
import propertyRepository from '../properties/property.repository';
import Unit from '../units/unit.model';
import { ITenant } from './tenant.types';
import ApiError from '../../utils/api-error';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { ownerScope } from '../../utils/owner-scope';
import userRepository from '../users/user.repository';
import redisService from '../../services/redis.service';
import tokenManager from '../../utils/token-manager';
import { CACHE_TTL } from '../../config/constants';
import { notifications } from '../../services/email/notifications';

class TenantService {
  async createTenant(user: AuthenticatedUser, tenantData: Partial<ITenant>) {
    const { property, unit } = tenantData;

    // Verify the property belongs to the logged-in user
    const propertyDoc = await propertyRepository.findManageable(
      property as unknown as string,
      user,
    );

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

    // Link the tenant to an existing user account with the same email
    const existingUser = tenantData.user
      ? null
      : await userRepository.findByEmail(tenantData.email!);
    const linkedUser = tenantData.user ?? existingUser?._id;

    // Create the tenant
    const tenant = await Tenant.create({
      ...tenantData,
      owner: propertyDoc.owner,
      user: linkedUser,
    });

    // Update the unit to occupied and set tenant reference
    await Unit.findByIdAndUpdate(unit, {
      status: 'occupied',
      tenant: tenant._id,
    });

    return tenant;
  }

  async getTenantsByOwner(user: AuthenticatedUser) {
    const tenants = await Tenant.find(ownerScope(user))
      .populate('property', 'title')
      .populate('unit', 'name')
      .sort({ createdAt: -1 });

    return tenants;
  }

  async findById(id: mongoose.Types.ObjectId | string) {
    return Tenant.findById(id);
  }

  async linkUserByEmail(userId: string, email: string) {
    await Tenant.updateMany(
      { email: email.toLowerCase(), user: { $exists: false } },
      { $set: { user: new mongoose.Types.ObjectId(userId) } },
    );
  }

  /**
   * Create a user account for a tenant that doesn't have one. Returns a
   * one-time token the tenant uses to set their password. If a user with the
   * tenant's email already exists, the tenant is linked to it instead.
   */
  async createAccount(id: string, user: AuthenticatedUser) {
    const tenant = await Tenant.findOne({
      _id: new mongoose.Types.ObjectId(id),
      ...ownerScope(user),
    });

    if (!tenant) {
      throw ApiError.notFound('Tenant not found');
    }

    if (tenant.user) {
      throw ApiError.conflict('This tenant already has an account');
    }

    const existingUser = await userRepository.findByEmail(tenant.email);

    if (existingUser) {
      tenant.user = new mongoose.Types.ObjectId(String(existingUser._id));
      await tenant.save();
      return { linkedExistingUser: true, setupToken: null };
    }

    const newUser = await userRepository.createUser({
      firstName: tenant.firstName,
      lastName: tenant.lastName,
      email: tenant.email,
      // Unusable random password until the tenant sets their own via the link
      password: tokenManager.generateOpaqueToken(),
    });

    tenant.user = new mongoose.Types.ObjectId(String(newUser._id));
    await tenant.save();

    const setupToken = tokenManager.generateOpaqueToken();
    await redisService.setPasswordSetupToken(
      setupToken,
      String(newUser._id),
      CACHE_TTL.PASSWORD_SETUP,
    );

    notifications.passwordSetup({ to: tenant.email, name: tenant.firstName, token: setupToken });

    return { linkedExistingUser: false, setupToken };
  }

  async getMyTenancies(userId: string) {
    return Tenant.find({ user: new mongoose.Types.ObjectId(userId) })
      .populate('property', 'title state lga country images usage propertyType price')
      .populate('unit', 'name floor description media annualRent annualServiceCharge')
      .sort({ leaseStartDate: -1 });
  }

  async getMyTenancyById(id: string, userId: string) {
    const tenancy = await Tenant.findOne({
      _id: new mongoose.Types.ObjectId(id),
      user: new mongoose.Types.ObjectId(userId),
    })
      .populate('property', 'title state lga country images usage propertyType price')
      .populate('unit', 'name floor description media annualRent annualServiceCharge');

    if (!tenancy) {
      throw ApiError.notFound('Tenancy not found');
    }

    return tenancy;
  }

  async getTenantById(id: string, user: AuthenticatedUser) {
    const tenant = await Tenant.findOne({
      _id: new mongoose.Types.ObjectId(id),
      ...ownerScope(user),
    })
      .populate('property')
      .populate('unit');

    if (!tenant) {
      throw ApiError.notFound('Tenant not found');
    }

    return tenant;
  }

  async updateTenant(id: string, user: AuthenticatedUser, tenantData: Partial<ITenant>) {
    // Find existing tenant
    const existingTenant = await Tenant.findOne({
      _id: new mongoose.Types.ObjectId(id),
      ...ownerScope(user),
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
      const newProperty = await propertyRepository.findManageable(
        property as unknown as string,
        user,
      );

      if (!newProperty) {
        throw ApiError.notFound('New property not found or you do not have permission');
      }

      // Keep the tenant's owner in sync with the landlord of the new property
      tenantData.owner = newProperty.owner;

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

  async deleteTenant(id: string, user: AuthenticatedUser) {
    // Find the tenant
    const tenant = await Tenant.findOne({
      _id: new mongoose.Types.ObjectId(id),
      ...ownerScope(user),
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
