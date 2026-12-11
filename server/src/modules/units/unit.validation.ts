import Joi, { ObjectSchema } from 'joi';
import { mediaValidation } from '../../utils/media.schema';

export const createUnitSchema: ObjectSchema = Joi.object({
  name: Joi.string().min(1).required(),
  floor: Joi.string().optional(),
  description: Joi.string().optional(),
  status: Joi.string().valid('vacant', 'occupied').optional(),
  media: Joi.array().items(mediaValidation).optional(),
  // null clears the unit's own rent, so it uses the property's again
  annualRent: Joi.number().min(0).allow(null).optional(),
  annualServiceCharge: Joi.number().min(0).optional(),
  propertyId: Joi.string().required(),
});

export const updateUnitSchema: ObjectSchema = Joi.object({
  name: Joi.string().min(1).optional(),
  floor: Joi.string().optional(),
  description: Joi.string().optional(),
  status: Joi.string().valid('vacant', 'occupied').optional(),
  media: Joi.array().items(mediaValidation).optional(),
  // null clears the unit's own rent, so it uses the property's again
  annualRent: Joi.number().min(0).allow(null).optional(),
  annualServiceCharge: Joi.number().min(0).optional(),
});

export const availableUnitsQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().required(),
});

export const unitQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().required(),
  status: Joi.string().valid('vacant', 'occupied').optional(),
});
