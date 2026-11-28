import Joi, { ObjectSchema } from 'joi';
import { PAYMENT_FREQUENCIES } from './payment.schedule';
import { InvoiceStatus } from './payment.types';

const frequency = Joi.string()
  .valid(...PAYMENT_FREQUENCIES)
  .required();

export const quoteQuerySchema: ObjectSchema = Joi.object({
  tenancyId: Joi.string().required(),
  frequency,
});

export const createInvoiceSchema: ObjectSchema = Joi.object({
  tenancyId: Joi.string().required(),
  frequency,
});

export const myInvoicesQuerySchema: ObjectSchema = Joi.object({
  tenancyId: Joi.string().required(),
});

export const invoiceQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().optional(),
  status: Joi.string()
    .valid(...Object.values(InvoiceStatus))
    .optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
