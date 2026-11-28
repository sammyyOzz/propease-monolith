import mongoose, { Schema } from 'mongoose';
import { IInvoiceDocument, InstallmentStatus, InvoiceStatus } from './payment.types';
import { PAYMENT_FREQUENCIES } from './payment.schedule';

const installmentSchema = new Schema({
  sequence: {
    type: Number,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  dueDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: Object.values(InstallmentStatus),
    default: InstallmentStatus.PENDING,
  },
  paidAt: {
    type: Date,
  },
  reference: {
    type: String,
  },
});

const invoiceSchema = new Schema<IInvoiceDocument>(
  {
    tenant: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    unit: {
      type: Schema.Types.ObjectId,
      ref: 'Unit',
      required: true,
    },
    landlord: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    payer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    periodStart: {
      type: Date,
      required: true,
    },
    periodEnd: {
      type: Date,
      required: true,
    },
    frequency: {
      type: String,
      enum: PAYMENT_FREQUENCIES,
      required: true,
    },
    interestPercent: {
      type: Number,
      required: true,
      min: 0,
    },
    // Amounts are in kobo
    rentAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    interestAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    amountPaid: {
      type: Number,
      default: 0,
    },
    installments: {
      type: [installmentSchema],
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(InvoiceStatus),
      default: InvoiceStatus.UNPAID,
    },
  },
  { timestamps: true },
);

// One invoice per tenancy period
invoiceSchema.index({ tenant: 1, periodStart: 1 }, { unique: true });

const Invoice = mongoose.model<IInvoiceDocument>('Invoice', invoiceSchema);

export default Invoice;
