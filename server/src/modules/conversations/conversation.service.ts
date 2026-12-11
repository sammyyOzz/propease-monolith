import { Types } from 'mongoose';
import conversationRepository, { unreadFilter } from './conversation.repository';
import {
  ConversationSide,
  IConversationDocument,
  IMessageData,
  IStartConversationData,
} from './conversation.types';
import propertyRepository from '../properties/property.repository';
import tenantService from '../tenants/tenant.service';
import userRepository from '../users/user.repository';
import { UserRoles } from '../users/user.types';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { idOf } from '../../utils/id-of';
import ApiError from '../../utils/api-error';
import { notifications } from '../../services/email/notifications';
import cacheService from '../../services/cache.service';

const sideOf = (user: AuthenticatedUser): ConversationSide =>
  user.role === UserRoles.ADMIN ? 'admin' : 'user';

const PREVIEW_LENGTH = 120;

class ConversationService {
  /**
   * Tenants and landlords start a conversation with PropEase management,
   * optionally about one of their tenancies or properties. Admins start one
   * with a chosen user.
   */
  async start(user: AuthenticatedUser, data: IStartConversationData) {
    const isAdmin = user.role === UserRoles.ADMIN;
    const participantId = isAdmin ? data.userId : user.userId;

    if (!participantId) {
      throw ApiError.badRequest('Choose who to message');
    }

    if (isAdmin && !(await userRepository.findById(participantId))) {
      throw ApiError.notFound('User not found');
    }

    let property: Types.ObjectId | undefined;
    let tenant: Types.ObjectId | undefined;

    if (data.tenancyId) {
      const tenancy = isAdmin
        ? await tenantService.findById(data.tenancyId)
        : await tenantService.getMyTenancyById(data.tenancyId, user.userId);
      if (!tenancy || String(tenancy.user) !== participantId) {
        throw ApiError.notFound('Tenancy not found for this user');
      }
      tenant = tenancy._id as Types.ObjectId;
      property = idOf(tenancy.property);
    } else if (data.propertyId) {
      const found = await propertyRepository.findManageable(data.propertyId, user);
      if (!found) {
        throw ApiError.notFound('Property not found');
      }
      property = found._id as Types.ObjectId;
    }

    const conversation = await conversationRepository.create({
      user: new Types.ObjectId(participantId),
      subject: data.subject,
      property,
      tenant,
      startedBy: new Types.ObjectId(user.userId),
      lastMessageAt: new Date(),
      lastMessageBy: sideOf(user),
    });

    await this.addMessage(conversation, user, data);

    return conversationRepository.findByIdPopulated(String(conversation._id));
  }

  /** Users see their own conversations; admins see everyone's. Each has an `unread` flag for the viewer. */
  async list(
    user: AuthenticatedUser,
    { unreadOnly }: { unreadOnly?: boolean },
    params: IPaginationParams,
  ) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);
    const side = sideOf(user);

    const filter = {
      ...(side === 'user' ? { user: new Types.ObjectId(user.userId) } : {}),
      ...(unreadOnly ? unreadFilter(side) : {}),
    };
    const { data, total } = await conversationRepository.findAll(filter, skip, limit);

    const withUnread = data.map((conversation) => ({
      ...conversation.toObject(),
      unread: this.isUnread(conversation, side),
    }));

    return PaginationHelper.formatResponse(withUnread, page, limit, total);
  }

  async unreadCount(user: AuthenticatedUser) {
    const side = sideOf(user);
    return conversationRepository.count({
      ...(side === 'user' ? { user: new Types.ObjectId(user.userId) } : {}),
      ...unreadFilter(side),
    });
  }

  /** Open a conversation with all its messages, marking it read for the viewer's side. */
  async get(id: string, user: AuthenticatedUser) {
    const conversation = await this.findAccessible(id, user);

    // Only write (and clear cached unread counts) when there was something unread,
    // so polling an open thread doesn't touch the database or the cache
    const side = sideOf(user);
    if (this.isUnread(conversation, side)) {
      conversation.set(side === 'user' ? 'userLastReadAt' : 'adminLastReadAt', new Date());
      await conversation.save();
      await cacheService.invalidateAll();
    }

    const [populated, messages] = await Promise.all([
      conversationRepository.findByIdPopulated(id),
      conversationRepository.findMessages(id),
    ]);

    return { conversation: populated, messages };
  }

  async reply(id: string, user: AuthenticatedUser, data: IMessageData) {
    const conversation = await this.findAccessible(id, user);
    return this.addMessage(conversation, user, data);
  }

  private async addMessage(
    conversation: IConversationDocument,
    user: AuthenticatedUser,
    { body, attachments }: IMessageData,
  ) {
    const side = sideOf(user);
    const now = new Date();

    const message = await conversationRepository.createMessage({
      conversation: conversation._id as Types.ObjectId,
      sender: new Types.ObjectId(user.userId),
      fromAdmin: side === 'admin',
      body,
      attachments: attachments ?? [],
    });

    conversation.lastMessageAt = now;
    conversation.lastMessageBy = side;
    conversation.lastMessagePreview = body.slice(0, PREVIEW_LENGTH);
    // The sender has obviously read their own message
    conversation.set(side === 'user' ? 'userLastReadAt' : 'adminLastReadAt', now);
    await conversation.save();

    // Email the other side: the user when PropEase writes, the team inbox when the user writes
    const participant =
      side === 'admin' ? await userRepository.findById(String(conversation.user)) : null;
    notifications.newMessage({
      toUser: participant?.email,
      toAdmins: side === 'user',
      recipientName: participant?.firstName,
      subject: conversation.subject,
      body,
      conversationId: String(conversation._id),
    });

    return message.populate('sender', 'firstName lastName');
  }

  private isUnread(conversation: IConversationDocument, side: ConversationSide) {
    if (conversation.lastMessageBy === side) return false;
    const readAt = side === 'user' ? conversation.userLastReadAt : conversation.adminLastReadAt;
    return !readAt || conversation.lastMessageAt > readAt;
  }

  private async findAccessible(id: string, user: AuthenticatedUser) {
    const conversation = await conversationRepository.findById(id);

    if (
      !conversation ||
      (user.role !== UserRoles.ADMIN && String(conversation.user) !== user.userId)
    ) {
      throw ApiError.notFound('Conversation not found');
    }

    return conversation;
  }
}

export const conversationService = new ConversationService();
export default conversationService;
