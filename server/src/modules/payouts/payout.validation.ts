import Joi, { ObjectSchema } from 'joi';
import { PayoutStatus } from './payout.types';

export const payoutQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().optional(),
  status: Joi.string()
    .valid(...Object.values(PayoutStatus))
    .optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
