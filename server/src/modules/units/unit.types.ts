import { Document, Types } from 'mongoose';
import { IMedia } from '../../types/media.types';

export interface IUnit {
  name: string;
  floor?: string;
  description?: string;
  status: 'vacant' | 'occupied';
  property: Types.ObjectId;
  tenant?: Types.ObjectId;
  media: IMedia[];
  /** Naira per year */
  annualRent?: number;
  /** Naira per year, facility management; set by admins only */
  annualServiceCharge?: number;
}

export interface IUnitDocument extends IUnit, Document {}

export interface IUnitFilters {
  propertyId?: string;
  status?: 'vacant' | 'occupied';
}
