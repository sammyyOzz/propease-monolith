import { Document, Types } from 'mongoose';

export enum PayoutStatus {
  PENDING = 'pending',
  PAID = 'paid',
}

/**
 * Rent PropEase owes a landlord for one invoice period. PropEase pays the full
 * period rent (no interest) whatever plan the tenant chose; admins send the
 * money outside the app and mark the payout paid.
 */
export interface IPayout {
  invoice: Types.ObjectId;
  landlord: Types.ObjectId;
  property: Types.ObjectId;
  unit: Types.ObjectId;
  tenant: Types.ObjectId;
  /** kobo */
  amount: number;
  periodStart: Date;
  periodEnd: Date;
  status: PayoutStatus;
  paidAt?: Date;
  paidBy?: Types.ObjectId;
  reference?: string;
  note?: string;
}

export interface IPayoutDocument extends IPayout, Document {}

export interface IPayoutFilters {
  propertyId?: string;
  status?: PayoutStatus;
}
