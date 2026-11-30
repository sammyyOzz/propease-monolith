import Joi, { ObjectSchema } from 'joi';
import { mediaValidation } from '../../utils/media.schema';
import { CostBearer } from '../expenses/expense.types';
import { SERVICE_CATEGORIES } from './service-request.constants';
import {
  ServiceRequestKind,
  ServiceRequestPriority,
  ServiceRequestStatus,
} from './service-request.types';

export const createServiceRequestSchema: ObjectSchema = Joi.object({
  tenancyId: Joi.string(),
  propertyId: Joi.string(),
  unitId: Joi.string().when('propertyId', { is: Joi.exist(), otherwise: Joi.forbidden() }),
  kind: Joi.string()
    .valid(...Object.values(ServiceRequestKind))
    .required(),
  category: Joi.string()
    .valid(...SERVICE_CATEGORIES)
    .required(),
  title: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().min(3).max(2000).required(),
  priority: Joi.string()
    .valid(...Object.values(ServiceRequestPriority))
    .optional(),
  media: Joi.array().items(mediaValidation).optional(),
}).xor('tenancyId', 'propertyId');

export const serviceRequestQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().optional(),
  status: Joi.string()
    .valid(...Object.values(ServiceRequestStatus))
    .optional(),
  kind: Joi.string()
    .valid(...Object.values(ServiceRequestKind))
    .optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

export const assignServiceRequestSchema: ObjectSchema = Joi.object({
  vendorId: Joi.string().required(),
  scheduledDate: Joi.date().optional(),
});

export const completeServiceRequestSchema: ObjectSchema = Joi.object({
  cost: Joi.number().min(0).required(),
  costBearer: Joi.string()
    .valid(...Object.values(CostBearer))
    .when('cost', { is: Joi.number().greater(0), then: Joi.required() }),
  completionNote: Joi.string().max(2000).allow('').optional(),
});

export const cancelServiceRequestSchema: ObjectSchema = Joi.object({
  reason: Joi.string().max(1000).allow('').optional(),
});
