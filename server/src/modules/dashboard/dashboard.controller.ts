import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import dashboardService from './dashboard.service';

const optionalDate = (value: unknown) => (value ? new Date(String(value)) : undefined);

class DashboardController {
  landlordSummary = asyncHandler(async (req: Request, res: Response) => {
    const summary = await dashboardService.landlordSummary(
      req.user!,
      req.query.propertyId as string | undefined,
    );

    res.status(200).json({ success: true, data: { summary } });
  });

  statement = asyncHandler(async (req: Request, res: Response) => {
    const statement = await dashboardService.statement(req.user!, {
      propertyId: req.query.propertyId as string | undefined,
      landlordId: req.query.landlordId as string | undefined,
      from: optionalDate(req.query.from),
      // Include the whole "to" day
      to: req.query.to ? new Date(`${String(req.query.to).slice(0, 10)}T23:59:59.999Z`) : undefined,
    });

    res.status(200).json({ success: true, data: { statement } });
  });

  adminOverview = asyncHandler(async (req: Request, res: Response) => {
    const overview = await dashboardService.adminOverview();

    res.status(200).json({ success: true, data: { overview } });
  });

  overdueRent = asyncHandler(async (req: Request, res: Response) => {
    const installments = await dashboardService.overdueRent();

    res.status(200).json({ success: true, data: { installments } });
  });
}

export const dashboardController = new DashboardController();
export default dashboardController;
