import mongoose, { Schema } from 'mongoose';
import { IUnitDocument } from './unit.types';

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
  },
  {
    timestamps: true,
  },
);

const Unit = mongoose.model<IUnitDocument>('Unit', unitSchema);

export default Unit;
