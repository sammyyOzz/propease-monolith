import Joi from 'joi';
import { Schema } from 'mongoose';
import { IMedia, MEDIA_RESOURCE_TYPES } from '../types/media.types';

export const mediaSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
    resourceType: {
      type: String,
      enum: MEDIA_RESOURCE_TYPES,
      required: true,
    },
  },
  { _id: false },
);

export const mediaValidation = Joi.object({
  url: Joi.string().uri().required(),
  publicId: Joi.string().required(),
  resourceType: Joi.string()
    .valid(...MEDIA_RESOURCE_TYPES)
    .required(),
});

/** Media present in `previous` but missing from `next` (matched by publicId). */
export const findRemovedMedia = (previous: IMedia[], next: IMedia[]): IMedia[] =>
  previous.filter((item) => !next.some((n) => n.publicId === item.publicId));
