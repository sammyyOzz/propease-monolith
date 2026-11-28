import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import inspectionService from './inspection.service';
import { InspectionStatus } from './inspection.types';

class InspectionController {
  request = asyncHandler(async (req: Request, res: Response) => {
    const inspection = await inspectionService.request(req.user!, req.body);

    res.status(201).json({
      success: true,
      message: 'Inspection requested',
      data: { inspection },
    });
  });

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      propertyId: req.query.propertyId as string | undefined,
      status: req.query.status as InspectionStatus | undefined,
    };
    const pagination = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
    };

    const result = await inspectionService.getAll(req.user!, filters, pagination);

    res.status(200).json({ success: true, data: result });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const inspection = await inspectionService.getById(req.params.id, req.user!);

    res.status(200).json({ success: true, data: { inspection } });
  });

  schedule = asyncHandler(async (req: Request, res: Response) => {
    const inspection = await inspectionService.schedule(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Inspection scheduled',
      data: { inspection },
    });
  });

  submitReport = asyncHandler(async (req: Request, res: Response) => {
    const inspection = await inspectionService.submitReport(req.params.id, req.user!, req.body);

    res.status(200).json({
      success: true,
      message: 'Inspection report submitted',
      data: { inspection },
    });
  });

  cancel = asyncHandler(async (req: Request, res: Response) => {
    const inspection = await inspectionService.cancel(req.params.id, req.user!, req.body.reason);

    res.status(200).json({
      success: true,
      message: 'Inspection cancelled',
      data: { inspection },
    });
  });
}

export const inspectionController = new InspectionController();
export default inspectionController;
