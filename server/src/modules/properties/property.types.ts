import { Document, Types } from 'mongoose';

export interface IProperty {
  title: string;
  description: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  images: string[];
  isAvailable: boolean;
  owner: Types.ObjectId;
}

export interface IPropertyDocument extends IProperty, Document {}

export interface IPropertyFilters {
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  isAvailable?: boolean;
}
