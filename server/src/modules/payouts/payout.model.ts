import mongoose, { Schema } from 'mongoose';
import { IPayoutDocument, PayoutStatus } from './payout.types';

const deductionSchema = new Schema(
  {
    expense: {
      type: Schema.Types.ObjectId,
      ref: 'Expense',
      required: true,
    },
    // kobo
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      required: true,
    },
  },
  { _id: false },
);

const payoutSchema = new Schema<IPayoutDocument>(
  {
    invoice: {
      type: Schema.Types.ObjectId,
      ref: 'Invoice',
      required: true,
      unique: true,
    },
    landlord: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    unit: {
      type: Schema.Types.ObjectId,
      ref: 'Unit',
      required: true,
    },
    tenant: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },
    // kobo
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    deductions: {
      type: [deductionSchema],
      default: [],
    },
    periodStart: {
      type: Date,
      required: true,
    },
    periodEnd: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(PayoutStatus),
      default: PayoutStatus.PENDING,
    },
    paidAt: {
      type: Date,
    },
    paidBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reference: {
      type: String,
      trim: true,
    },
    note: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

const Payout = mongoose.model<IPayoutDocument>('Payout', payoutSchema);

export default Payout;
