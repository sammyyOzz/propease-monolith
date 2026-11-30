import { FilterQuery } from 'mongoose';
import { Conversation, Message } from './conversation.model';
import {
  ConversationSide,
  IConversation,
  IConversationDocument,
  IMessage,
  IMessageDocument,
} from './conversation.types';

const POPULATE = [
  { path: 'user', select: 'firstName lastName email' },
  { path: 'property', select: 'title' },
];

/** Conversations whose latest message came from the other side after this side last read. */
export const unreadFilter = (side: ConversationSide): FilterQuery<IConversation> => {
  const readField = side === 'user' ? '$userLastReadAt' : '$adminLastReadAt';
  return {
    lastMessageBy: side === 'user' ? 'admin' : 'user',
    // A missing read time compares as null, which is older than any date
    $expr: { $gt: ['$lastMessageAt', readField] },
  };
};

class ConversationRepository {
  async create(data: Partial<IConversation>): Promise<IConversationDocument> {
    return Conversation.create(data);
  }

  async findById(id: string): Promise<IConversationDocument | null> {
    return Conversation.findById(id);
  }

  async findByIdPopulated(id: string): Promise<IConversationDocument | null> {
    const conversation = await this.findById(id);
    return conversation ? conversation.populate(POPULATE) : null;
  }

  async findAll(
    filter: FilterQuery<IConversation>,
    skip: number,
    limit: number,
  ): Promise<{ data: IConversationDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      Conversation.find(filter)
        .populate(POPULATE)
        .sort({ lastMessageAt: -1 })
        .skip(skip)
        .limit(limit),
      Conversation.countDocuments(filter),
    ]);

    return { data, total };
  }

  async count(filter: FilterQuery<IConversation>): Promise<number> {
    return Conversation.countDocuments(filter);
  }

  async createMessage(data: Partial<IMessage>): Promise<IMessageDocument> {
    return Message.create(data);
  }

  async findMessages(conversationId: string): Promise<IMessageDocument[]> {
    return Message.find({ conversation: conversationId })
      .populate('sender', 'firstName lastName')
      .sort({ createdAt: 1 });
  }
}

export const conversationRepository = new ConversationRepository();
export default conversationRepository;
