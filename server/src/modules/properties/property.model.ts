import mongoose, { Schema } from 'mongoose';
import { IPropertyDocument, PROPERTY_USAGES } from './property.types';

const propertySchema = new Schema<IPropertyDocument>(
  {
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
    // Annual rent in naira. Units use it unless they set their own annualRent.
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    propertyType: {
      type: String,
      enum: ['duplex', 'shortlet', 'warehouse', 'high-rise-building', 'penthouse', 'estate'],
      required: true,
    },
    usage: {
      type: String,
      enum: PROPERTY_USAGES,
      required: true,
    },
    category: {
      type: String,
      enum: ['for-rent', 'company-owned', 'third-party'],
      required: true,
    },
    country: {
      type: String,
      required: true,
      default: 'Nigeria',
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    lga: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: Number,
      required: true,
      min: 0,
    },
    totalUnits: {
      type: Number,
      min: 0,
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const Property = mongoose.model<IPropertyDocument>('Property', propertySchema);

export default Property;
