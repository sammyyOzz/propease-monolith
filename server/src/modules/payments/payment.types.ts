import { Document, Types } from 'mongoose';
import { PaymentFrequency } from './payment.schedule';

export enum InvoiceType {
  /** Rent (+ service charge) for a tenancy period, paid on the tenant's chosen plan */
  RENT = 'rent',
  /** One-off amount billed to a tenant, e.g. a repair they're responsible for */
  CHARGE = 'charge',
}

export enum InvoiceStatus {
  UNPAID = 'unpaid',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
}

export enum InstallmentStatus {
  PENDING = 'pending',
  PAID = 'paid',
}

export enum PaymentStatus {
  INITIALIZED = 'initialized',
  SUCCESS = 'success',
  FAILED = 'failed',
}

/** All money fields are in kobo. */
export interface IInstallment {
  _id: Types.ObjectId;
  sequence: number;
  amount: number;
  dueDate: Date;
  status: InstallmentStatus;
  paidAt?: Date;
  reference?: string;
}

/**
 * Money a tenant owes. Rent invoices cover one tenancy period with the
 * installment schedule the tenant chose; charge invoices are a single payment.
 */
export interface IInvoice {
  type: InvoiceType;
  tenant: Types.ObjectId;
  property: Types.ObjectId;
  unit: Types.ObjectId;
  landlord: Types.ObjectId;
  payer: Types.ObjectId;
  /** Rent invoices only */
  periodStart?: Date;
  periodEnd?: Date;
  frequency?: PaymentFrequency;
  interestPercent?: number;
  rentAmount: number;
  serviceChargeAmount: number;
  interestAmount: number;
  /** Charge invoices only */
  description?: string;
  serviceRequest?: Types.ObjectId;
  totalAmount: number;
  amountPaid: number;
  installments: IInstallment[];
  status: InvoiceStatus;
}

export interface IInvoiceDocument extends IInvoice, Document {}

/** One Paystack checkout attempt for an installment. */
export interface IPayment {
  reference: string;
  invoice: Types.ObjectId;
  installment: Types.ObjectId;
  payer: Types.ObjectId;
  amount: number;
  status: PaymentStatus;
  channel?: string;
  paidAt?: Date;
}

export interface IPaymentDocument extends IPayment, Document {}

export interface IInvoiceFilters {
  propertyId?: string;
  type?: InvoiceType;
  status?: InvoiceStatus;
}
