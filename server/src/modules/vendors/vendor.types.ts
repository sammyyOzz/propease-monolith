import { Document, Types } from 'mongoose';
import { ServiceCategory } from '../service-requests/service-request.constants';

export interface IVendor {
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  services: ServiceCategory[];
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  notes?: string;
  isActive: boolean;
}

export interface IVendorDocument extends IVendor, Document {}

export interface IVendorFilters {
  service?: ServiceCategory;
  isActive?: boolean;
}

export enum VendorPaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
}

/** What PropEase owes a vendor for a completed job. Admins pay outside the app, then mark it paid. */
export interface IVendorPayment {
  vendor: Types.ObjectId;
  serviceRequest: Types.ObjectId;
  expense: Types.ObjectId;
  property: Types.ObjectId;
  /** kobo */
  amount: number;
  status: VendorPaymentStatus;
  paidAt?: Date;
  paidBy?: Types.ObjectId;
  reference?: string;
  note?: string;
}

export interface IVendorPaymentDocument extends IVendorPayment, Document {}
