import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import conversationService from './conversation.service';

class ConversationController {
  start = asyncHandler(async (req: Request, res: Response) => {
    const conversation = await conversationService.start(req.user!, req.body);

    res.status(201).json({ success: true, message: 'Message sent', data: { conversation } });
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const result = await conversationService.list(
      req.user!,
      { unreadOnly: req.query.unread === 'true' },
      {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 20,
      },
    );

    res.status(200).json({ success: true, data: result });
  });

  unreadCount = asyncHandler(async (req: Request, res: Response) => {
    const count = await conversationService.unreadCount(req.user!);

    res.status(200).json({ success: true, data: { count } });
  });

  get = asyncHandler(async (req: Request, res: Response) => {
    const result = await conversationService.get(req.params.id, req.user!);

    res.status(200).json({ success: true, data: result });
  });

  reply = asyncHandler(async (req: Request, res: Response) => {
    const message = await conversationService.reply(req.params.id, req.user!, req.body);

    res.status(201).json({ success: true, message: 'Message sent', data: { message } });
  });
}

export const conversationController = new ConversationController();
export default conversationController;
