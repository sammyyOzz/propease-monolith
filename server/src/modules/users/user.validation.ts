import Joi, { ObjectSchema } from 'joi';
import { UserRoles } from './user.types';

export const userQuerySchema: ObjectSchema = Joi.object({
  search: Joi.string().max(100).allow('').optional(),
  role: Joi.string()
    .valid(...Object.values(UserRoles))
    .optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});

export const setRoleSchema: ObjectSchema = Joi.object({
  role: Joi.string()
    .valid(...Object.values(UserRoles))
    .required(),
});
