import { Document, Types } from 'mongoose';
import { ITenantProfile } from '../tenants/tenant.types';

export enum ApplicationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn',
}

export interface IApplication {
  applicant: Types.ObjectId;
  property: Types.ObjectId;
  unit: Types.ObjectId;
  profile: ITenantProfile;
  desiredMoveInDate?: Date;
  message?: string;
  status: ApplicationStatus;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  reviewNote?: string;
  tenant?: Types.ObjectId;
  screening?: Types.ObjectId;
}

export interface IApplicationDocument extends IApplication, Document {}

export interface IApplicationFilters {
  propertyId?: string;
  status?: ApplicationStatus;
}

export interface IApproveApplicationData {
  leaseStartDate: Date;
  leaseEndDate: Date;
  moveInDate: Date;
  reviewNote?: string;
}
