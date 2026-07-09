import Joi, { ObjectSchema } from 'joi';

export const createUnitSchema: ObjectSchema = Joi.object({
  name: Joi.string().min(1).required(),
  floor: Joi.string().optional(),
  description: Joi.string().optional(),
  status: Joi.string().valid('vacant', 'occupied').optional(),
  propertyId: Joi.string().required(),
});

export const updateUnitSchema: ObjectSchema = Joi.object({
  name: Joi.string().min(1).optional(),
  floor: Joi.string().optional(),
  description: Joi.string().optional(),
  status: Joi.string().valid('vacant', 'occupied').optional(),
});

export const unitQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().required(),
  status: Joi.string().valid('vacant', 'occupied').optional(),
});
