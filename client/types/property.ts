/** Older properties may lack fields added later (type, usage, category, location, size). */
export interface Property {
  _id: string;
  title: string;
  description: string;
  price: number;
  propertyType?: 'duplex' | 'shortlet' | 'warehouse' | 'high-rise-building' | 'penthouse' | 'estate';
  usage?: 'residential' | 'commercial' | 'shortlet' | 'estate';
  category?: 'for-rent' | 'company-owned' | 'third-party';
  country: string;
  state?: string;
  lga?: string;
  size?: number;
  totalUnits?: number;
  amenities: string[];
  images: string[];
  isAvailable: boolean;
  createdAt: string;
}
