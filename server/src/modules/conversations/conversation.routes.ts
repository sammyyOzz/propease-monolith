import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { conversationController } from './conversation.controller';
import {
  conversationQuerySchema,
  messageSchema,
  startConversationSchema,
} from './conversation.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Messages
 *   description: Conversations between tenants/landlords and PropEase management
 */

/**
 * @swagger
 * /v1/conversations:
 *   post:
 *     summary: Start a conversation (subject + first message; optional tenancyId or propertyId; admins also send userId)
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: List conversations (yours, or all for admins), newest first, each with an unread flag
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authenticate, validate(startConversationSchema), conversationController.start);
router.get('/', authenticate, validateQuery(conversationQuerySchema), conversationController.list);

/**
 * @swagger
 * /v1/conversations/unread-count:
 *   get:
 *     summary: Number of conversations with messages the viewer hasn't read
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 */
router.get('/unread-count', authenticate, conversationController.unreadCount);

/**
 * @swagger
 * /v1/conversations/{id}:
 *   get:
 *     summary: Open a conversation with its messages (marks it read)
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', authenticate, conversationController.get);

/**
 * @swagger
 * /v1/conversations/{id}/messages:
 *   post:
 *     summary: Reply in a conversation (body, attachments)
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:id/messages', authenticate, validate(messageSchema), conversationController.reply);

export default router;
