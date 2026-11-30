import Joi, { ObjectSchema } from 'joi';
import { Types } from 'mongoose';
import { AuthenticatedUser } from '../middleware/auth.middleware';

export interface IMarkPaidInput {
  /** Bank transfer reference */
  reference: string;
  note?: string;
}

/** Fields recorded when an admin confirms a payment they made outside the app. */
export const markPaidFields = (admin: AuthenticatedUser, { reference, note }: IMarkPaidInput) => ({
  status: 'paid' as const,
  paidAt: new Date(),
  paidBy: new Types.ObjectId(admin.userId),
  reference,
  note,
});

export const markPaidSchema: ObjectSchema = Joi.object({
  reference: Joi.string().trim().min(1).max(200).required(),
  note: Joi.string().max(1000).allow('').optional(),
});
