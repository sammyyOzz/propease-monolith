import { Media } from './media';

export type InspectionStatus = 'requested' | 'scheduled' | 'completed' | 'cancelled';
export type PropertyCondition = 'excellent' | 'good' | 'fair' | 'poor';

export interface Inspection {
  _id: string;
  property: { _id: string; title: string; state: string; lga: string };
  unit?: { _id: string; name: string };
  requestedBy: { _id: string; firstName: string; lastName: string };
  preferredDate?: string;
  notes?: string;
  status: InspectionStatus;
  scheduledDate?: string;
  inspector?: string;
  report?: {
    summary: string;
    condition: PropertyCondition;
    findings?: string;
    media: Media[];
    submittedAt: string;
  };
  cancelReason?: string;
  createdAt: string;
}
