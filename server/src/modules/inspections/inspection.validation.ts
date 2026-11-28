import Joi, { ObjectSchema } from 'joi';
import { mediaValidation } from '../../utils/media.schema';
import { InspectionStatus, PropertyCondition } from './inspection.types';

export const requestInspectionSchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().required(),
  unitId: Joi.string().optional(),
  preferredDate: Joi.date().optional(),
  notes: Joi.string().max(2000).allow('').optional(),
});

export const inspectionQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().optional(),
  status: Joi.string()
    .valid(...Object.values(InspectionStatus))
    .optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

export const scheduleInspectionSchema: ObjectSchema = Joi.object({
  scheduledDate: Joi.date().required(),
  inspector: Joi.string().trim().min(1).max(200).required(),
});

export const submitReportSchema: ObjectSchema = Joi.object({
  summary: Joi.string().trim().min(3).max(2000).required(),
  condition: Joi.string()
    .valid(...Object.values(PropertyCondition))
    .required(),
  findings: Joi.string().max(5000).allow('').optional(),
  media: Joi.array().items(mediaValidation).optional(),
});

export const cancelInspectionSchema: ObjectSchema = Joi.object({
  reason: Joi.string().max(1000).allow('').optional(),
});
