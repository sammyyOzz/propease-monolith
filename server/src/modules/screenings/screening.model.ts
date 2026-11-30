import mongoose, { Schema } from 'mongoose';
import { CheckStatus, IScreeningDocument, ScreeningStatus } from './screening.types';
import { IDENTITY_ID_TYPES } from '../../services/identity/identity.types';
import { mediaSchema } from '../../utils/media.schema';

const manualCheckSchema = new Schema(
  {
    status: {
      type: String,
      enum: Object.values(CheckStatus),
      default: CheckStatus.PENDING,
    },
    note: {
      type: String,
      trim: true,
    },
  },
  { _id: false },
);

const identityCheckSchema = new Schema(
  {
    idType: {
      type: String,
      enum: IDENTITY_ID_TYPES,
      required: true,
    },
    idNumberLast4: {
      type: String,
      required: true,
    },
    provider: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['verified', 'mismatch', 'not_found'],
      required: true,
    },
    checks: [
      {
        _id: false,
        field: String,
        matched: Boolean,
        confidence: Number,
      },
    ],
    checkedAt: {
      type: Date,
      required: true,
    },
    checkedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { _id: false },
);

const screeningSchema = new Schema<IScreeningDocument>(
  {
    // One screening per application or per tenant
    application: {
      type: Schema.Types.ObjectId,
      ref: 'Application',
      unique: true,
      sparse: true,
    },
    tenant: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      unique: true,
      sparse: true,
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    landlord: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      firstName: { type: String, required: true, trim: true },
      lastName: { type: String, required: true, trim: true },
      email: { type: String, required: true, lowercase: true, trim: true },
      dateOfBirth: { type: Date },
    },
    status: {
      type: String,
      enum: Object.values(ScreeningStatus),
      default: ScreeningStatus.IN_PROGRESS,
    },
    identityChecks: {
      type: [identityCheckSchema],
      default: [],
    },
    employment: {
      type: manualCheckSchema,
      default: () => ({}),
    },
    previousLandlord: {
      type: manualCheckSchema,
      default: () => ({}),
    },
    guarantor: {
      type: manualCheckSchema,
      default: () => ({}),
    },
    documents: {
      type: [mediaSchema],
      default: [],
    },
    adminNotes: {
      type: String,
      trim: true,
    },
    decisionNote: {
      type: String,
      trim: true,
    },
    decidedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    decidedAt: {
      type: Date,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true },
);

const Screening = mongoose.model<IScreeningDocument>('Screening', screeningSchema);

export default Screening;
