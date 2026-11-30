import { Document, Types } from 'mongoose';

export enum PayoutStatus {
  PENDING = 'pending',
  PAID = 'paid',
}

/** A landlord-paid cost (e.g. a repair) taken off a payout. */
export interface IPayoutDeduction {
  expense: Types.ObjectId;
  /** kobo */
  amount: number;
  description: string;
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
  /** kobo; the period rent before deductions */
  amount: number;
  deductions: IPayoutDeduction[];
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

/** What's left to pay the landlord after deductions (kobo). */
export const getNetAmount = (payout: Pick<IPayout, 'amount' | 'deductions'>) =>
  payout.amount - payout.deductions.reduce((total, d) => total + d.amount, 0);
