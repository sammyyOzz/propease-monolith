import { Document, Types } from 'mongoose';
import { IMedia } from '../../types/media.types';

export enum DocumentType {
  LEASE = 'lease',
  AGREEMENT = 'agreement',
  ID = 'id',
  RECEIPT = 'receipt',
  REPORT = 'report',
  OTHER = 'other',
}

/** Who besides admins can see a document. */
export enum DocumentVisibility {
  /** Landlord and the tenant(s) it concerns */
  SHARED = 'shared',
  LANDLORD = 'landlord',
  /** PropEase admins only */
  ADMIN = 'admin',
}

/** A file kept against a property, optionally for one tenancy (e.g. a lease). */
export interface IPropertyDocument {
  property: Types.ObjectId;
  /** Set when the document concerns one tenancy; otherwise it's property-wide */
  tenant?: Types.ObjectId;
  landlord: Types.ObjectId;
  title: string;
  type: DocumentType;
  file: IMedia;
  visibility: DocumentVisibility;
  uploadedBy: Types.ObjectId;
}

export interface IPropertyDocumentDocument extends IPropertyDocument, Document {}

export interface IUploadDocumentData {
  /** Landlords/admins upload to a property (optionally for one tenancy)… */
  propertyId?: string;
  tenantId?: string;
  /** …tenants upload to their own tenancy */
  tenancyId?: string;
  title: string;
  type: DocumentType;
  file: IMedia;
  visibility?: DocumentVisibility;
}
