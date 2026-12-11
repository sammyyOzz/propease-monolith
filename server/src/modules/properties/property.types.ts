import { Document, Types } from 'mongoose';

export const PROPERTY_USAGES = ['residential', 'commercial', 'shortlet', 'estate'] as const;

export type PropertyUsage = (typeof PROPERTY_USAGES)[number];

export interface IProperty {
  title: string;
  description: string;
  /** Annual rent in naira; units use it unless they set their own */
  price: number;
  propertyType: 'duplex' | 'shortlet' | 'warehouse' | 'high-rise-building' | 'penthouse' | 'estate';
  usage: PropertyUsage;
  category: 'for-rent' | 'company-owned' | 'third-party';
  country: string;
  state: string;
  lga: string;
  size: number;
  totalUnits?: number;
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
  usage?: string;
  category?: string;
  state?: string;
  lga?: string;
  isAvailable?: boolean;
}
