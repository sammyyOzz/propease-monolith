import { Document, Types } from 'mongoose';
import { IMedia } from '../../types/media.types';

export type ConversationSide = 'user' | 'admin';

/**
 * A thread between one tenant or landlord (`user`) and PropEase management
 * (any admin), optionally about a tenancy or a property.
 */
export interface IConversation {
  user: Types.ObjectId;
  subject: string;
  property?: Types.ObjectId;
  tenant?: Types.ObjectId;
  startedBy: Types.ObjectId;
  lastMessageAt: Date;
  lastMessageBy: ConversationSide;
  lastMessagePreview: string;
  userLastReadAt?: Date;
  adminLastReadAt?: Date;
}

export interface IConversationDocument extends IConversation, Document {}

export interface IMessage {
  conversation: Types.ObjectId;
  sender: Types.ObjectId;
  fromAdmin: boolean;
  body: string;
  attachments: IMedia[];
}

export interface IMessageDocument extends IMessage, Document {}

export interface IStartConversationData {
  subject: string;
  body: string;
  attachments?: IMedia[];
  tenancyId?: string;
  propertyId?: string;
  /** Admins only: who to start the conversation with */
  userId?: string;
}

export interface IMessageData {
  body: string;
  attachments?: IMedia[];
}
