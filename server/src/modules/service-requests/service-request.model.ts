import mongoose, { Schema } from 'mongoose';
import {
  IServiceRequestDocument,
  ServiceRequestKind,
  ServiceRequestPriority,
  ServiceRequestStatus,
} from './service-request.types';
import { SERVICE_CATEGORIES } from './service-request.constants';
import { CostBearer } from '../expenses/expense.types';
import { mediaSchema } from '../../utils/media.schema';

const serviceRequestSchema = new Schema<IServiceRequestDocument>(
  {
    kind: {
      type: String,
      enum: Object.values(ServiceRequestKind),
      required: true,
    },
    category: {
      type: String,
      enum: SERVICE_CATEGORIES,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    priority: {
      type: String,
      enum: Object.values(ServiceRequestPriority),
      default: ServiceRequestPriority.MEDIUM,
    },
    media: {
      type: [mediaSchema],
      default: [],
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
    },
    tenant: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
    },
    landlord: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    raisedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(ServiceRequestStatus),
      default: ServiceRequestStatus.OPEN,
    },
    vendor: {
      type: Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    scheduledDate: {
      type: Date,
    },
    // kobo
    cost: {
      type: Number,
      min: 0,
    },
    costBearer: {
      type: String,
      enum: Object.values(CostBearer),
    },
    completionNote: {
      type: String,
      trim: true,
    },
    completedAt: {
      type: Date,
    },
    cancelReason: {
      type: String,
      trim: true,
    },
    expense: {
      type: Schema.Types.ObjectId,
      ref: 'Expense',
    },
  },
  { timestamps: true },
);

const ServiceRequest = mongoose.model<IServiceRequestDocument>(
  'ServiceRequest',
  serviceRequestSchema,
);

export default ServiceRequest;
