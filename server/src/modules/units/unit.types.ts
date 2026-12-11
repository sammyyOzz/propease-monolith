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
  /** Naira per year. Empty means the unit uses its property's annual rent. */
  annualRent?: number | null;
  /** Naira per year, facility management; set by admins only */
  annualServiceCharge?: number;
}

export interface IUnitDocument extends IUnit, Document {}

export interface IUnitFilters {
  propertyId?: string;
  status?: 'vacant' | 'occupied';
}

/** A unit's own annual rent if it has one, otherwise its property's (naira per year). */
export const effectiveAnnualRent = (
  unit: Pick<IUnit, 'annualRent'>,
  property: { price?: number },
): number | undefined => unit.annualRent ?? property.price;
