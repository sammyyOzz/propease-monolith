import { Media } from './media';

export type ScreeningStatus = 'in_progress' | 'passed' | 'failed';
export type CheckStatus = 'pending' | 'passed' | 'failed' | 'not_applicable';
export type ManualCheck = 'employment' | 'previousLandlord' | 'guarantor';
export type IdentityIdType = 'nin' | 'bvn';

export interface IdentityCheck {
  idType: IdentityIdType;
  idNumberLast4: string;
  provider: string;
  status: 'verified' | 'mismatch' | 'not_found';
  checks: { field: 'first_name' | 'last_name' | 'date_of_birth'; matched: boolean; confidence?: number }[];
  checkedAt: string;
}

export interface Screening {
  _id: string;
  application?: { _id: string; status: string } | string;
  tenant?: string;
  property: { _id: string; title: string };
  subject: { firstName: string; lastName: string; email: string; dateOfBirth?: string };
  status: ScreeningStatus;
  identityChecks: IdentityCheck[];
  employment: { status: CheckStatus; note?: string };
  previousLandlord: { status: CheckStatus; note?: string };
  guarantor: { status: CheckStatus; note?: string };
  documents: Media[];
  adminNotes?: string;
  decisionNote?: string;
  decidedAt?: string;
  createdAt: string;
}
