import { Document, Types } from 'mongoose';
import { IMedia } from '../../types/media.types';

export enum InspectionStatus {
  REQUESTED = 'requested',
  SCHEDULED = 'scheduled',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum PropertyCondition {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
}

export interface IInspectionReport {
  summary: string;
  condition: PropertyCondition;
  findings?: string;
  /** Photos, videos and documents (e.g. a PDF report) */
  media: IMedia[];
  submittedAt: Date;
  submittedBy: Types.ObjectId;
}

/** A visit to check a property (or one unit) is intact, ending in a report for the landlord. */
export interface IInspection {
  property: Types.ObjectId;
  unit?: Types.ObjectId;
  landlord: Types.ObjectId;
  requestedBy: Types.ObjectId;
  preferredDate?: Date;
  notes?: string;
  status: InspectionStatus;
  scheduledDate?: Date;
  inspector?: string;
  report?: IInspectionReport;
  cancelReason?: string;
}

export interface IInspectionDocument extends IInspection, Document {}

export interface IInspectionFilters {
  propertyId?: string;
  status?: InspectionStatus;
}

export interface IRequestInspectionData {
  propertyId: string;
  unitId?: string;
  preferredDate?: Date;
  notes?: string;
}

export interface ISubmitReportData {
  summary: string;
  condition: PropertyCondition;
  findings?: string;
  media?: IMedia[];
}
