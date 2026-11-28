import { Media } from './media';

export interface Tenant {
  _id: string;
  firstName: string;
  lastName: string;
}

export interface Unit {
  _id: string;
  name: string;
  floor?: string;
  description?: string;
  status: 'vacant' | 'occupied';
  property: string;
  tenant?: Tenant;
  media: Media[];
  /** Naira per year */
  annualRent?: number;
  /** Naira per year, facility management; set by admins */
  annualServiceCharge?: number;
  createdAt: string;
  updatedAt: string;
}
