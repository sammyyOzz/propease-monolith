import mongoose, { Schema } from 'mongoose';
import { IConversationDocument, IMessageDocument } from './conversation.types';
import { mediaSchema } from '../../utils/media.schema';

const conversationSchema = new Schema<IConversationDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: 'Property',
    },
    tenant: {
      type: Schema.Types.ObjectId,
      ref: 'Tenant',
    },
    startedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lastMessageAt: {
      type: Date,
      required: true,
      index: true,
    },
    lastMessageBy: {
      type: String,
      enum: ['user', 'admin'],
      required: true,
    },
    lastMessagePreview: {
      type: String,
      default: '',
    },
    userLastReadAt: {
      type: Date,
    },
    adminLastReadAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

const messageSchema = new Schema<IMessageDocument>(
  {
    conversation: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fromAdmin: {
      type: Boolean,
      required: true,
    },
    body: {
      type: String,
      required: true,
      trim: true,
    },
    attachments: {
      type: [mediaSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export const Conversation = mongoose.model<IConversationDocument>(
  'Conversation',
  conversationSchema,
);
export const Message = mongoose.model<IMessageDocument>('Message', messageSchema);
