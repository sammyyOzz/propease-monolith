import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import serviceRequestService from './service-request.service';
import { ServiceRequestKind, ServiceRequestStatus } from './service-request.types';

const getPagination = (req: Request) => ({
  page: parseInt(req.query.page as string) || 1,
  limit: parseInt(req.query.limit as string) || 10,
});

class ServiceRequestController {
  create = asyncHandler(async (req: Request, res: Response) => {
    const serviceRequest = await serviceRequestService.create(req.user!, req.body);

    res.status(201).json({
      success: true,
      message: 'Request submitted successfully',
      data: { serviceRequest },
    });
  });

  getMine = asyncHandler(async (req: Request, res: Response) => {
    const result = await serviceRequestService.getMine(req.user!, getPagination(req));

    res.status(200).json({ success: true, data: result });
  });

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      propertyId: req.query.propertyId as string | undefined,
      status: req.query.status as ServiceRequestStatus | undefined,
      kind: req.query.kind as ServiceRequestKind | undefined,
    };

    const result = await serviceRequestService.getAll(req.user!, filters, getPagination(req));

    res.status(200).json({ success: true, data: result });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const serviceRequest = await serviceRequestService.getById(req.params.id, req.user!);

    res.status(200).json({ success: true, data: { serviceRequest } });
  });

  assign = asyncHandler(async (req: Request, res: Response) => {
    const serviceRequest = await serviceRequestService.assign(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Vendor assigned',
      data: { serviceRequest },
    });
  });

  start = asyncHandler(async (req: Request, res: Response) => {
    const serviceRequest = await serviceRequestService.start(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Job started',
      data: { serviceRequest },
    });
  });

  complete = asyncHandler(async (req: Request, res: Response) => {
    const serviceRequest = await serviceRequestService.complete(req.params.id, req.user!, req.body);

    res.status(200).json({
      success: true,
      message: 'Job completed',
      data: { serviceRequest },
    });
  });

  cancel = asyncHandler(async (req: Request, res: Response) => {
    const serviceRequest = await serviceRequestService.cancel(
      req.params.id,
      req.user!,
      req.body.reason,
    );

    res.status(200).json({
      success: true,
      message: 'Request cancelled',
      data: { serviceRequest },
    });
  });
}

export const serviceRequestController = new ServiceRequestController();
export default serviceRequestController;
