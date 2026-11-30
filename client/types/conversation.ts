import { Media } from './media';

export interface Conversation {
  _id: string;
  user: { _id: string; firstName: string; lastName: string; email: string };
  subject: string;
  property?: { _id: string; title: string };
  tenant?: string;
  lastMessageAt: string;
  lastMessageBy: 'user' | 'admin';
  lastMessagePreview: string;
  /** For the viewer */
  unread?: boolean;
}

export interface Message {
  _id: string;
  sender: { _id: string; firstName: string; lastName: string };
  fromAdmin: boolean;
  body: string;
  attachments: Media[];
  createdAt: string;
}
