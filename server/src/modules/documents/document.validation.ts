import Joi, { ObjectSchema } from 'joi';
import { mediaValidation } from '../../utils/media.schema';
import { DocumentType, DocumentVisibility } from './document.types';

export const uploadDocumentSchema: ObjectSchema = Joi.object({
  propertyId: Joi.string(),
  tenantId: Joi.string().when('propertyId', { is: Joi.exist(), otherwise: Joi.forbidden() }),
  tenancyId: Joi.string(),
  title: Joi.string().trim().min(1).max(200).required(),
  type: Joi.string()
    .valid(...Object.values(DocumentType))
    .required(),
  file: mediaValidation.required(),
  visibility: Joi.string()
    .valid(...Object.values(DocumentVisibility))
    .optional(),
}).xor('propertyId', 'tenancyId');

export const documentQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string(),
  tenancyId: Joi.string(),
}).xor('propertyId', 'tenancyId');
