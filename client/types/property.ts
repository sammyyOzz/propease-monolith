export interface Property {
  _id: string;
  title: string;
  description: string;
  price: number;
  propertyType: 'duplex' | 'shortlet' | 'warehouse' | 'high-rise-building' | 'penthouse' | 'estate';
  category: 'for-rent' | 'for-sale' | 'company-owned' | 'third-party';
  country: string;
  state: string;
  lga: string;
  size: number;
  totalUnits?: number;
  occupiedUnits?: number;
  amenities: string[];
  images: string[];
  isAvailable: boolean;
  createdAt: string;
}
