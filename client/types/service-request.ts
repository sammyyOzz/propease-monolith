import { Media } from './media';

export type ServiceRequestKind = 'maintenance' | 'facility';
export type ServiceRequestPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ServiceRequestStatus = 'open' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
export type CostBearer = 'landlord' | 'tenant' | 'propease';

export interface ServiceRequest {
  _id: string;
  kind: ServiceRequestKind;
  category: string;
  title: string;
  description: string;
  priority: ServiceRequestPriority;
  media: Media[];
  property: { _id: string; title: string };
  unit?: { _id: string; name: string };
  tenant?: string;
  raisedBy: { _id: string; firstName: string; lastName: string };
  status: ServiceRequestStatus;
  vendor?: { _id: string; name: string; phone: string };
  scheduledDate?: string;
  /** kobo */
  cost?: number;
  costBearer?: CostBearer;
  completionNote?: string;
  completedAt?: string;
  cancelReason?: string;
  createdAt: string;
}

export interface Vendor {
  _id: string;
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  services: string[];
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  notes?: string;
  isActive: boolean;
}

export interface VendorPayment {
  _id: string;
  vendor: Pick<Vendor, '_id' | 'name' | 'phone' | 'bankName' | 'accountName' | 'accountNumber'>;
  serviceRequest: { _id: string; title: string; category: string };
  property: { _id: string; title: string };
  /** kobo */
  amount: number;
  status: 'pending' | 'paid';
  paidAt?: string;
  reference?: string;
}

export interface Expense {
  _id: string;
  property: { _id: string; title: string };
  unit?: { _id: string; name: string };
  vendor?: { _id: string; name: string };
  category: 'maintenance' | 'facility' | 'other';
  description: string;
  /** kobo */
  amount: number;
  bearer: CostBearer;
  date: string;
  deductionStatus: 'not_applicable' | 'pending' | 'deducted';
}
