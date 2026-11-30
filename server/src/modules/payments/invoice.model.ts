import mongoose, { Schema } from 'mongoose';
import { IInvoiceDocument, InstallmentStatus, InvoiceStatus, InvoiceType } from './payment.types';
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

// Period fields only apply to rent invoices
function isRent(this: { type: InvoiceType }) {
  return this.type === InvoiceType.RENT;
}

const invoiceSchema = new Schema<IInvoiceDocument>(
  {
    type: {
      type: String,
      enum: Object.values(InvoiceType),
      default: InvoiceType.RENT,
    },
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
      required: isRent,
    },
    periodEnd: {
      type: Date,
      required: isRent,
    },
    frequency: {
      type: String,
      enum: PAYMENT_FREQUENCIES,
      required: isRent,
    },
    interestPercent: {
      type: Number,
      min: 0,
      default: 0,
    },
    // Amounts are in kobo
    rentAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    serviceChargeAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    interestAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    description: {
      type: String,
      trim: true,
    },
    serviceRequest: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceRequest',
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

// One rent invoice per tenancy period (charges have no period)
invoiceSchema.index(
  { tenant: 1, periodStart: 1 },
  {
    unique: true,
    partialFilterExpression: { type: InvoiceType.RENT },
    name: 'tenant_rent_period_unique',
  },
);

const Invoice = mongoose.model<IInvoiceDocument>('Invoice', invoiceSchema);

export default Invoice;
