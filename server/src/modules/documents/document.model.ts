import mongoose, { Schema } from 'mongoose';
import { DocumentType, DocumentVisibility, IPropertyDocumentDocument } from './document.types';
import { mediaSchema } from '../../utils/media.schema';

const documentSchema = new Schema<IPropertyDocumentDocument>(
  {
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
      index: true,
    },
    tenant: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
      index: true,
    },
    landlord: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(DocumentType),
      required: true,
    },
    file: {
      type: mediaSchema,
      required: true,
    },
    visibility: {
      type: String,
      enum: Object.values(DocumentVisibility),
      default: DocumentVisibility.SHARED,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true },
);

const PropertyDocument = mongoose.model<IPropertyDocumentDocument>('Document', documentSchema);

export default PropertyDocument;
