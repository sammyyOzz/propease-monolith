import mongoose, { Schema } from 'mongoose';
import { IInspectionDocument, InspectionStatus, PropertyCondition } from './inspection.types';
import { mediaSchema } from '../../utils/media.schema';

const reportSchema = new Schema(
  {
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    condition: {
      type: String,
      enum: Object.values(PropertyCondition),
      required: true,
    },
    findings: {
      type: String,
      trim: true,
    },
    media: {
      type: [mediaSchema],
      default: [],
    },
    submittedAt: {
      type: Date,
      required: true,
    },
    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { _id: false },
);

const inspectionSchema = new Schema<IInspectionDocument>(
  {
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
    landlord: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    preferredDate: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(InspectionStatus),
      default: InspectionStatus.REQUESTED,
    },
    scheduledDate: {
      type: Date,
    },
    inspector: {
      type: String,
      trim: true,
    },
    report: {
      type: reportSchema,
    },
    cancelReason: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);

const Inspection = mongoose.model<IInspectionDocument>('Inspection', inspectionSchema);

export default Inspection;
