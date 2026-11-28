import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import payoutService from './payout.service';
import { PayoutStatus } from './payout.types';

class PayoutController {
  getPayouts = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      propertyId: req.query.propertyId as string | undefined,
      status: req.query.status as PayoutStatus | undefined,
    };
    const pagination = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
    };

    const result = await payoutService.getPayouts(req.user!, filters, pagination);

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  markPaid = asyncHandler(async (req: Request, res: Response) => {
    const payout = await payoutService.markPaid(req.params.id, req.user!, req.body);

    res.status(200).json({
      success: true,
      message: 'Payout marked as paid',
      data: { payout },
    });
  });
}

export const payoutController = new PayoutController();
export default payoutController;
