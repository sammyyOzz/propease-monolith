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
  /** The unit's own annual rent (naira); empty means it uses the property's */
  annualRent?: number | null;
  /** The rent that actually applies: the unit's own, or the property's */
  effectiveAnnualRent?: number;
  /** Naira per year, facility management; set by admins */
  annualServiceCharge?: number;
  createdAt: string;
  updatedAt: string;
}
