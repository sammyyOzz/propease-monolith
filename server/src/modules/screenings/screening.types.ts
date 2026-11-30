import { Document, Types } from 'mongoose';
import { IMedia } from '../../types/media.types';
import {
  IdentityCheckStatus,
  IdentityIdType,
  IIdentityFieldCheck,
} from '../../services/identity/identity.types';

export enum ScreeningStatus {
  IN_PROGRESS = 'in_progress',
  PASSED = 'passed',
  FAILED = 'failed',
}

export enum CheckStatus {
  PENDING = 'pending',
  PASSED = 'passed',
  FAILED = 'failed',
  NOT_APPLICABLE = 'not_applicable',
}

/** Checks an admin does by hand (calls, documents) and records here. */
export const MANUAL_CHECKS = ['employment', 'previousLandlord', 'guarantor'] as const;
export type ManualCheck = (typeof MANUAL_CHECKS)[number];

export interface IManualCheck {
  status: CheckStatus;
  note?: string;
}

/** One run of the identity provider. Only the last 4 digits of the ID are kept. */
export interface IIdentityCheckRecord {
  idType: IdentityIdType;
  idNumberLast4: string;
  provider: string;
  status: IdentityCheckStatus;
  checks: IIdentityFieldCheck[];
  checkedAt: Date;
  checkedBy: Types.ObjectId;
}

/** Background screening of a rental applicant or an existing tenant. */
export interface IScreening {
  application?: Types.ObjectId;
  tenant?: Types.ObjectId;
  property: Types.ObjectId;
  landlord: Types.ObjectId;
  subject: {
    firstName: string;
    lastName: string;
    email: string;
    dateOfBirth?: Date;
  };
  status: ScreeningStatus;
  identityChecks: IIdentityCheckRecord[];
  employment: IManualCheck;
  previousLandlord: IManualCheck;
  guarantor: IManualCheck;
  documents: IMedia[];
  adminNotes?: string;
  decisionNote?: string;
  decidedBy?: Types.ObjectId;
  decidedAt?: Date;
  createdBy: Types.ObjectId;
}

export interface IScreeningDocument extends IScreening, Document {}

export interface IScreeningFilters {
  propertyId?: string;
  status?: ScreeningStatus;
}

export type IUpdateScreeningData = Partial<Record<ManualCheck, IManualCheck>> & {
  documents?: IMedia[];
  adminNotes?: string;
};

export interface IRunIdentityCheckData {
  idType: IdentityIdType;
  idNumber: string;
  /** Default to the subject's details */
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
}
