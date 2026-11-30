import mongoose, { Schema } from 'mongoose';
import { ApplicationStatus, IApplicationDocument } from './application.types';
import { tenantProfileDefinition } from '../tenants/tenant.profile';

const applicationSchema = new Schema<IApplicationDocument>(
  {
    applicant: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    unit: {
      type: Schema.Types.ObjectId,
      ref: 'Unit',
      required: true,
    },
    profile: {
      type: new Schema(tenantProfileDefinition, { _id: false }),
      required: true,
    },
    desiredMoveInDate: {
      type: Date,
    },
    message: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(ApplicationStatus),
      default: ApplicationStatus.PENDING,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    reviewNote: {
      type: String,
      trim: true,
    },
    tenant: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
    },
    screening: {
      type: Schema.Types.ObjectId,
      ref: 'Screening',
    },
  },
  { timestamps: true },
);

const Application = mongoose.model<IApplicationDocument>('Application', applicationSchema);

export default Application;
