import Joi, { ObjectSchema } from 'joi';
import { SERVICE_CATEGORIES } from '../service-requests/service-request.constants';
import { VendorPaymentStatus } from './vendor.types';

const vendorFields = {
  name: Joi.string().trim().min(1),
  contactName: Joi.string().trim().allow(''),
  phone: Joi.string().trim().min(1),
  email: Joi.string().email().allow(''),
  services: Joi.array().items(Joi.string().valid(...SERVICE_CATEGORIES)),
  bankName: Joi.string().trim().allow(''),
  accountName: Joi.string().trim().allow(''),
  accountNumber: Joi.string().trim().allow(''),
  notes: Joi.string().max(1000).allow(''),
  isActive: Joi.boolean(),
};

export const createVendorSchema: ObjectSchema = Joi.object(vendorFields).fork(
  ['name', 'phone'],
  (schema) => schema.required(),
);

export const updateVendorSchema: ObjectSchema = Joi.object(vendorFields).min(1);

export const vendorQuerySchema: ObjectSchema = Joi.object({
  service: Joi.string()
    .valid(...SERVICE_CATEGORIES)
    .optional(),
  isActive: Joi.boolean().optional(),
});

export const vendorPaymentQuerySchema: ObjectSchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(VendorPaymentStatus))
    .optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
