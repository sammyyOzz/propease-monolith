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
  createdAt: string;
  updatedAt: string;
}
