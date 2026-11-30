import Joi, { ObjectSchema } from 'joi';

export const landlordSummaryQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().optional(),
});

export const statementQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().optional(),
  landlordId: Joi.string().optional(),
  from: Joi.date().optional(),
  to: Joi.date().optional(),
}).oxor('propertyId', 'landlordId');
