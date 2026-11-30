import mongoose, { Schema } from 'mongoose';
import { IVendorDocument, IVendorPaymentDocument, VendorPaymentStatus } from './vendor.types';
import { SERVICE_CATEGORIES } from '../service-requests/service-request.constants';

const vendorSchema = new Schema<IVendorDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    contactName: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
    services: {
      type: [String],
      enum: SERVICE_CATEGORIES,
      default: [],
    },
    bankName: {
      type: String,
      trim: true,
    },
    accountName: {
      type: String,
      trim: true,
    },
    accountNumber: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

const vendorPaymentSchema = new Schema<IVendorPaymentDocument>(
  {
    vendor: {
      type: Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
      index: true,
    },
    serviceRequest: {
      type: Schema.Types.ObjectId,
      ref: 'ServiceRequest',
      required: true,
      unique: true,
    },
    expense: {
      type: Schema.Types.ObjectId,
      ref: 'Expense',
      required: true,
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    // kobo
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: Object.values(VendorPaymentStatus),
      default: VendorPaymentStatus.PENDING,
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

export const Vendor = mongoose.model<IVendorDocument>('Vendor', vendorSchema);
export const VendorPayment = mongoose.model<IVendorPaymentDocument>(
  'VendorPayment',
  vendorPaymentSchema,
);
