import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import applicationService from './application.service';
import { ApplicationStatus } from './application.types';

const getPagination = (req: Request) => ({
  page: parseInt(req.query.page as string) || 1,
  limit: parseInt(req.query.limit as string) || 10,
});

class ApplicationController {
  apply = asyncHandler(async (req: Request, res: Response) => {
    const application = await applicationService.apply(req.user!, req.body);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: { application },
    });
  });

  getMyApplications = asyncHandler(async (req: Request, res: Response) => {
    const result = await applicationService.getMyApplications(req.user!, getPagination(req));

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  getApplications = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      propertyId: req.query.propertyId as string | undefined,
      status: req.query.status as ApplicationStatus | undefined,
    };

    const result = await applicationService.getApplications(req.user!, filters, getPagination(req));

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  withdraw = asyncHandler(async (req: Request, res: Response) => {
    const application = await applicationService.withdraw(req.params.id, req.user!);

    res.status(200).json({
      success: true,
      message: 'Application withdrawn',
      data: { application },
    });
  });

  approve = asyncHandler(async (req: Request, res: Response) => {
    const application = await applicationService.approve(req.params.id, req.user!, req.body);

    res.status(200).json({
      success: true,
      message: 'Application approved and tenant created',
      data: { application },
    });
  });

  reject = asyncHandler(async (req: Request, res: Response) => {
    const application = await applicationService.reject(
      req.params.id,
      req.user!,
      req.body.reviewNote,
    );

    res.status(200).json({
      success: true,
      message: 'Application rejected',
      data: { application },
    });
  });
}

export const applicationController = new ApplicationController();
export default applicationController;
