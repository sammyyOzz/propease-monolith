import Joi, { ObjectSchema } from 'joi';
import { CostBearer } from './expense.types';

export const expenseQuerySchema: ObjectSchema = Joi.object({
  propertyId: Joi.string().optional(),
  bearer: Joi.string()
    .valid(...Object.values(CostBearer))
    .optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
