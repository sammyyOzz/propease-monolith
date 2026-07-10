import { Document, Types } from 'mongoose';

export interface IUnit {
  name: string;
  floor?: string;
  description?: string;
  status: 'vacant' | 'occupied';
  property: Types.ObjectId;
  tenant?: Types.ObjectId;
}

export interface IUnitDocument extends IUnit, Document {}

export interface IUnitFilters {
  propertyId?: string;
  status?: 'vacant' | 'occupied';
}
