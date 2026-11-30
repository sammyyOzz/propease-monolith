import { Media } from './media';

export type DocumentType = 'lease' | 'agreement' | 'id' | 'receipt' | 'report' | 'other';
export type DocumentVisibility = 'shared' | 'landlord' | 'admin';

export interface PropertyDocument {
  _id: string;
  property: string;
  tenant?: { _id: string; firstName: string; lastName: string };
  title: string;
  type: DocumentType;
  file: Media;
  visibility: DocumentVisibility;
  uploadedBy: { _id: string; firstName: string; lastName: string };
  createdAt: string;
}
