import Joi, { ObjectSchema } from 'joi';

export const createPropertySchema: ObjectSchema = Joi.object({
  title: Joi.string().min(3).required(),
  description: Joi.string().min(10).required(),
  price: Joi.number().min(0).required(),
  location: Joi.string().min(2).required(),
  bedrooms: Joi.number().integer().min(0).required(),
  bathrooms: Joi.number().min(0).required(),
  isAvailable: Joi.boolean().optional(),
  images: Joi.array().items(Joi.string().uri()).optional(),
});

export const updatePropertySchema: ObjectSchema = Joi.object({
  title: Joi.string().min(3).optional(),
  description: Joi.string().min(10).optional(),
  price: Joi.number().min(0).optional(),
  location: Joi.string().min(2).optional(),
  bedrooms: Joi.number().integer().min(0).optional(),
  bathrooms: Joi.number().min(0).optional(),
  isAvailable: Joi.boolean().optional(),
  images: Joi.array().items(Joi.string().uri()).optional(),
  removedImages: Joi.array().items(Joi.string().uri()).optional(),
});

export const propertyQuerySchema: ObjectSchema = Joi.object({
  location: Joi.string().optional(),
  minPrice: Joi.number().min(0).optional(),
  maxPrice: Joi.number().min(0).optional(),
  bedrooms: Joi.number().integer().min(0).optional(),
  bathrooms: Joi.number().min(0).optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
