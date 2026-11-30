import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import screeningService from './screening.service';
import { ScreeningStatus } from './screening.types';

class ScreeningController {
  open = asyncHandler(async (req: Request, res: Response) => {
    const { screening, created } = await screeningService.open(req.user!, req.body);

    res.status(created ? 201 : 200).json({
      success: true,
      message: created ? 'Screening started' : 'Screening already exists',
      data: { screening },
    });
  });

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      propertyId: req.query.propertyId as string | undefined,
      status: req.query.status as ScreeningStatus | undefined,
    };
    const pagination = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
    };

    const result = await screeningService.getAll(req.user!, filters, pagination);

    res.status(200).json({ success: true, data: result });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const screening = await screeningService.getById(req.params.id, req.user!);

    res.status(200).json({ success: true, data: { screening } });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const screening = await screeningService.update(req.params.id, req.body);

    res.status(200).json({ success: true, message: 'Screening updated', data: { screening } });
  });

  runIdentityCheck = asyncHandler(async (req: Request, res: Response) => {
    const screening = await screeningService.runIdentityCheck(req.params.id, req.user!, req.body);

    res
      .status(200)
      .json({ success: true, message: 'Identity check complete', data: { screening } });
  });

  decide = asyncHandler(async (req: Request, res: Response) => {
    const screening = await screeningService.decide(req.params.id, req.user!, req.body);

    res.status(200).json({ success: true, message: 'Screening decided', data: { screening } });
  });
}

export const screeningController = new ScreeningController();
export default screeningController;
