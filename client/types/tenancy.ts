import { Media } from './media';
import { Property } from './property';

/** A tenant record as seen by the tenant themselves. */
export interface Tenancy {
  _id: string;
  property: Pick<Property, '_id' | 'title' | 'state' | 'lga' | 'country' | 'images' | 'usage' | 'propertyType'>;
  unit: { _id: string; name: string; floor?: string; description?: string; media: Media[]; annualRent?: number; annualServiceCharge?: number };
  leaseStartDate: string;
  leaseEndDate: string;
  moveInDate: string;
}
