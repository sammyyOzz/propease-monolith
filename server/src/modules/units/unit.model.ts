import mongoose, { Schema } from 'mongoose';
import { IUnitDocument } from './unit.types';
import { mediaSchema } from '../../utils/media.schema';

const unitSchema = new Schema<IUnitDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    floor: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['vacant', 'occupied'],
      default: 'vacant',
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    tenant: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
    },
    media: {
      type: [mediaSchema],
      default: [],
    },
    // Naira per year
    annualRent: {
      type: Number,
      min: 0,
    },
    // Naira per year, facility management; set by admins only
    annualServiceCharge: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

const Unit = mongoose.model<IUnitDocument>('Unit', unitSchema);

export default Unit;
