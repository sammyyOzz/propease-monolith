import Joi, { ObjectSchema } from 'joi';

export const signupSchema: ObjectSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  firstName: Joi.string().min(2).required(),
  lastName: Joi.string().min(2).required(),
});

export const signinSchema: ObjectSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const refreshTokenSchema: ObjectSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

export const setPasswordSchema: ObjectSchema = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(6).required(),
});
