import { Document, Types } from 'mongoose';
import { IMedia } from '../../types/media.types';
import { CostBearer } from '../expenses/expense.types';
import { ServiceCategory } from './service-request.constants';

export enum ServiceRequestKind {
  MAINTENANCE = 'maintenance',
  FACILITY = 'facility',
}

export enum ServiceRequestPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum ServiceRequestStatus {
  OPEN = 'open',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

/** A maintenance or facility-management job on a property (optionally one unit). */
export interface IServiceRequest {
  kind: ServiceRequestKind;
  category: ServiceCategory;
  title: string;
  description: string;
  priority: ServiceRequestPriority;
  media: IMedia[];
  property: Types.ObjectId;
  unit?: Types.ObjectId;
  /** The tenancy on the unit, if any (needed to bill the tenant) */
  tenant?: Types.ObjectId;
  landlord: Types.ObjectId;
  raisedBy: Types.ObjectId;
  status: ServiceRequestStatus;
  vendor?: Types.ObjectId;
  scheduledDate?: Date;
  /** kobo */
  cost?: number;
  costBearer?: CostBearer;
  completionNote?: string;
  completedAt?: Date;
  cancelReason?: string;
  expense?: Types.ObjectId;
}

export interface IServiceRequestDocument extends IServiceRequest, Document {}

export interface IServiceRequestFilters {
  propertyId?: string;
  status?: ServiceRequestStatus;
  kind?: ServiceRequestKind;
}

export interface ICreateServiceRequestData {
  /** Tenants raise requests for their tenancy… */
  tenancyId?: string;
  /** …landlords and admins pick a property (and optionally a unit) */
  propertyId?: string;
  unitId?: string;
  kind: ServiceRequestKind;
  category: ServiceCategory;
  title: string;
  description: string;
  priority: ServiceRequestPriority;
  media?: IMedia[];
}

export interface ICompleteServiceRequestData {
  /** Naira; 0 when there's nothing to pay */
  cost: number;
  costBearer?: CostBearer;
  completionNote?: string;
}
