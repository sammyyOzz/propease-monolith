import Joi, { ObjectSchema } from 'joi';
import { tenantProfileValidation } from '../tenants/tenant.profile';
import { ApplicationStatus } from './application.types';

export const createApplicationSchema: ObjectSchema = Joi.object({
  unit: Joi.string().required(),
  // email comes from the applicant's account, so it isn't required here
  profile: Joi.object(tenantProfileValidation)
    .fork(['email'], (schema) => schema.optional())
    .required(),
  desiredMoveInDate: Joi.date().optional(),
  message: Joi.string().max(1000).allow('').optional(),
});

export const approveApplicationSchema: ObjectSchema = Joi.object({
  leaseStartDate: Joi.date().required(),
  leaseEndDate: Joi.date().greater(Joi.ref('leaseStartDate')).required(),
  moveInDate: Joi.date().required(),
  reviewNote: Joi.string().max(1000).allow('').optional(),
});

export const rejectApplicationSchema: ObjectSchema = Joi.object({
  reviewNote: Joi.string().max(1000).allow('').optional(),
});

export const applicationQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().optional(),
  status: Joi.string()
    .valid(...Object.values(ApplicationStatus))
    .optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

export const paginationQuerySchema: ObjectSchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
