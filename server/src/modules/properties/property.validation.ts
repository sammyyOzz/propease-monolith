import Joi, { ObjectSchema } from 'joi';
import { PROPERTY_USAGES } from './property.types';

export const createPropertySchema: ObjectSchema = Joi.object({
  title: Joi.string().min(3).required(),
  description: Joi.string().min(10).required(),
  price: Joi.number().min(0).required(),
  propertyType: Joi.string().valid('duplex', 'shortlet', 'warehouse', 'high-rise-building', 'penthouse', 'estate').required(),
  usage: Joi.string()
    .valid(...PROPERTY_USAGES)
    .required(),
  category: Joi.string().valid('for-rent', 'company-owned', 'third-party').required(),
  country: Joi.string().required(),
  state: Joi.string().required(),
  lga: Joi.string().required(),
  size: Joi.number().min(0).required(),
  totalUnits: Joi.number().integer().min(0).optional(),
  amenities: Joi.array().items(Joi.string()).optional(),
  isAvailable: Joi.boolean().optional(),
  images: Joi.array().items(Joi.string().uri()).optional(),
});

export const updatePropertySchema: ObjectSchema = Joi.object({
  title: Joi.string().min(3).optional(),
  description: Joi.string().min(10).optional(),
  price: Joi.number().min(0).optional(),
  propertyType: Joi.string().valid('duplex', 'shortlet', 'warehouse', 'high-rise-building', 'penthouse', 'estate').optional(),
  usage: Joi.string()
    .valid(...PROPERTY_USAGES)
    .optional(),
  category: Joi.string().valid('for-rent', 'company-owned', 'third-party').optional(),
  country: Joi.string().optional(),
  state: Joi.string().optional(),
  lga: Joi.string().optional(),
  size: Joi.number().min(0).optional(),
  totalUnits: Joi.number().integer().min(0).optional(),
  amenities: Joi.array().items(Joi.string()).optional(),
  isAvailable: Joi.boolean().optional(),
  images: Joi.array().items(Joi.string().uri()).optional(),
});

export const propertyQuerySchema: ObjectSchema = Joi.object({
  minPrice: Joi.number().min(0).optional(),
  maxPrice: Joi.number().min(0).optional(),
  propertyType: Joi.string().optional(),
  usage: Joi.string()
    .valid(...PROPERTY_USAGES)
    .optional(),
  category: Joi.string().optional(),
  state: Joi.string().optional(),
  lga: Joi.string().optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
