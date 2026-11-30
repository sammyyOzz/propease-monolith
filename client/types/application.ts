import { TenantProfileValues } from '@/components/tenant-profile-fields';

export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn';

export interface Application {
  _id: string;
  applicant: { _id: string; firstName: string; lastName: string; email: string };
  property: { _id: string; title: string; state: string; lga: string };
  unit: { _id: string; name: string; status: 'vacant' | 'occupied' };
  profile: TenantProfileValues;
  desiredMoveInDate?: string;
  message?: string;
  status: ApplicationStatus;
  reviewNote?: string;
  reviewedAt?: string;
  screening?: { _id: string; status: 'in_progress' | 'passed' | 'failed' };
  createdAt: string;
}
