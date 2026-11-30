import mongoose, { Schema } from 'mongoose';
import { ITenantDocument } from './tenant.types';
import { tenantProfileDefinition } from './tenant.profile';

const tenantSchema = new Schema<ITenantDocument>(
  {
    ...tenantProfileDefinition,
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    unit: {
      type: Schema.Types.ObjectId,
      ref: 'Unit',
      required: true,
    },
    leaseStartDate: {
      type: Date,
      required: true,
    },
    leaseEndDate: {
      type: Date,
      required: true,
    },
    moveInDate: {
      type: Date,
      required: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
  },
  { timestamps: true },
);

const Tenant = mongoose.model<ITenantDocument>('Tenant', tenantSchema);

export default Tenant;
