import { Document, Types } from 'mongoose';

export interface IProperty {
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
  owner: Types.ObjectId;
}

export interface IPropertyDocument extends IProperty, Document {}

export interface IPropertyFilters {
  minPrice?: number;
  maxPrice?: number;
  propertyType?: string;
  category?: string;
  state?: string;
  lga?: string;
  isAvailable?: boolean;
}
