import Joi from 'joi';
import { Gender } from './tenant.types';

/**
 * A tenant's personal details. Shared by tenant records and rental
 * applications, so an approved application maps straight onto a tenant.
 */
export const tenantProfileDefinition = {
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  dateOfBirth: {
    type: Date,
    required: true,
  },
  gender: {
    type: String,
    enum: Object.values(Gender),
    required: true,
  },
  nationality: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  residentialAddress: {
    country: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    lga: {
      type: String,
      required: true,
      trim: true,
    },
  },
  emergencyContact: {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    relationship: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
  },
  guarantor: {
    firstName: {
      type: String,
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
    },
    relationship: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
  },
};

export const tenantProfileValidation = {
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
    firstName: Joi.string().min(1).allow('').optional(),
    lastName: Joi.string().min(1).allow('').optional(),
    relationship: Joi.string().min(1).allow('').optional(),
    phone: Joi.string().min(1).allow('').optional(),
    email: Joi.string().email().allow('').optional(),
  }).optional(),
};
