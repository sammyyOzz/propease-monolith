import Joi, { ObjectSchema } from 'joi';
import { mediaValidation } from '../../utils/media.schema';

const messageFields = {
  body: Joi.string().trim().min(1).max(5000).required(),
  attachments: Joi.array().items(mediaValidation).max(10).optional(),
};

export const startConversationSchema: ObjectSchema = Joi.object({
  subject: Joi.string().trim().min(1).max(200).required(),
  ...messageFields,
  tenancyId: Joi.string(),
  propertyId: Joi.string(),
  userId: Joi.string(),
}).oxor('tenancyId', 'propertyId');

export const messageSchema: ObjectSchema = Joi.object(messageFields);

export const conversationQuerySchema: ObjectSchema = Joi.object({
  unread: Joi.boolean().optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
});
