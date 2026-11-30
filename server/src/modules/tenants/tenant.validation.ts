import Joi, { ObjectSchema } from 'joi';
import { tenantProfileValidation } from './tenant.profile';

export const createTenantSchema: ObjectSchema = Joi.object({
  ...tenantProfileValidation,
  property: Joi.string().required(),
  unit: Joi.string().required(),
  leaseStartDate: Joi.date().required(),
  leaseEndDate: Joi.date().required(),
  moveInDate: Joi.date().required(),
});

export const updateTenantSchema: ObjectSchema = Joi.object({
  firstName: Joi.string().min(1).optional(),
  lastName: Joi.string().min(1).optional(),
  dateOfBirth: Joi.date().optional(),
  gender: Joi.string().valid('male', 'female', 'other').optional(),
  nationality: Joi.string().min(1).optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().min(1).optional(),
  residentialAddress: Joi.object({
    country: Joi.string().optional(),
    state: Joi.string().optional(),
    lga: Joi.string().optional(),
  }).optional(),
  emergencyContact: Joi.object({
    firstName: Joi.string().min(1).optional(),
    lastName: Joi.string().min(1).optional(),
    relationship: Joi.string().min(1).optional(),
    phone: Joi.string().min(1).optional(),
    email: Joi.string().email().optional(),
  }).optional(),
  guarantor: Joi.object({
    firstName: Joi.string().min(1).allow('').optional(),
    lastName: Joi.string().min(1).allow('').optional(),
    relationship: Joi.string().min(1).allow('').optional(),
    phone: Joi.string().min(1).allow('').optional(),
    email: Joi.string().email().allow('').optional(),
  }).optional(),
  property: Joi.string().optional(),
  unit: Joi.string().optional(),
  leaseStartDate: Joi.date().optional(),
  leaseEndDate: Joi.date().optional(),
  moveInDate: Joi.date().optional(),
});
