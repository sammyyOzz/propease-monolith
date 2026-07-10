import Joi, { ObjectSchema } from 'joi';

export const createTenantSchema: ObjectSchema = Joi.object({
  firstName: Joi.string().min(1).required(),
  lastName: Joi.string().min(1).required(),
  dateOfBirth: Joi.date().required(),
  gender: Joi.string().valid('male', 'female', 'other').required(),
  nationality: Joi.string().min(1).required(),
  email: Joi.string().email().required(),
  phone: Joi.string().min(1).required(),
  residentialAddress: Joi.object({
    country: Joi.string().required(),
    state: Joi.string().required(),
    lga: Joi.string().required(),
  }).required(),
  emergencyContact: Joi.object({
    firstName: Joi.string().min(1).required(),
    lastName: Joi.string().min(1).required(),
    relationship: Joi.string().min(1).required(),
    phone: Joi.string().min(1).required(),
    email: Joi.string().email().required(),
  }).required(),
  guarantor: Joi.object({
    firstName: Joi.string().min(1).optional(),
    lastName: Joi.string().min(1).optional(),
    relationship: Joi.string().min(1).optional(),
    phone: Joi.string().min(1).optional(),
    email: Joi.string().email().optional(),
  }).optional(),
  property: Joi.string().required(),
  unit: Joi.string().required(),
  leaseStartDate: Joi.date().required(),
  leaseEndDate: Joi.date().required(),
  moveInDate: Joi.date().required(),
});

export const updateTenantSchema: ObjectSchema = Joi.object({
  firstName: Joi.string().min(1).optional(),
  lastName: Joi.string().min(1).optional(),
  dateOfBirth: Joi.date().optional(),
  gender: Joi.string().valid('male', 'female', 'other').optional(),
  nationality: Joi.string().min(1).optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().min(1).optional(),
  residentialAddress: Joi.object({
    country: Joi.string().optional(),
    state: Joi.string().optional(),
    lga: Joi.string().optional(),
  }).optional(),
  emergencyContact: Joi.object({
    firstName: Joi.string().min(1).optional(),
    lastName: Joi.string().min(1).optional(),
    relationship: Joi.string().min(1).optional(),
    phone: Joi.string().min(1).optional(),
    email: Joi.string().email().optional(),
  }).optional(),
  guarantor: Joi.object({
    firstName: Joi.string().min(1).optional(),
    lastName: Joi.string().min(1).optional(),
    relationship: Joi.string().min(1).optional(),
    phone: Joi.string().min(1).optional(),
    email: Joi.string().email().optional(),
  }).optional(),
  property: Joi.string().optional(),
  unit: Joi.string().optional(),
  leaseStartDate: Joi.date().optional(),
  leaseEndDate: Joi.date().optional(),
  moveInDate: Joi.date().optional(),
});
