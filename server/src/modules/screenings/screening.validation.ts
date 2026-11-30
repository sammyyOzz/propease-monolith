import Joi, { ObjectSchema } from 'joi';
import { mediaValidation } from '../../utils/media.schema';
import { IDENTITY_ID_TYPES } from '../../services/identity/identity.types';
import { CheckStatus, MANUAL_CHECKS, ScreeningStatus } from './screening.types';

export const openScreeningSchema: ObjectSchema = Joi.object({
  applicationId: Joi.string(),
  tenantId: Joi.string(),
}).xor('applicationId', 'tenantId');

const manualCheck = Joi.object({
  status: Joi.string()
    .valid(...Object.values(CheckStatus))
    .required(),
  note: Joi.string().max(2000).allow('').optional(),
});

export const updateScreeningSchema: ObjectSchema = Joi.object({
  ...Object.fromEntries(MANUAL_CHECKS.map((check) => [check, manualCheck])),
  documents: Joi.array().items(mediaValidation).optional(),
  adminNotes: Joi.string().max(5000).allow('').optional(),
}).min(1);

export const identityCheckSchema: ObjectSchema = Joi.object({
  idType: Joi.string()
    .valid(...IDENTITY_ID_TYPES)
    .required(),
  idNumber: Joi.string()
    .pattern(/^\d{11}$/)
    .required()
    .messages({ 'string.pattern.base': 'NIN/BVN must be 11 digits' }),
  firstName: Joi.string().trim().min(1).optional(),
  lastName: Joi.string().trim().min(1).optional(),
  dateOfBirth: Joi.string().isoDate().optional(),
});

export const decideScreeningSchema: ObjectSchema = Joi.object({
  result: Joi.string().valid(ScreeningStatus.PASSED, ScreeningStatus.FAILED).required(),
  note: Joi.string().max(2000).allow('').optional(),
});

export const screeningQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().optional(),
  status: Joi.string()
    .valid(...Object.values(ScreeningStatus))
    .optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
