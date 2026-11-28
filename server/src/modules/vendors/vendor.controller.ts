import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import vendorService from './vendor.service';
import { VendorPaymentStatus } from './vendor.types';
import { ServiceCategory } from '../service-requests/service-request.constants';

class VendorController {
  createVendor = asyncHandler(async (req: Request, res: Response) => {
    const vendor = await vendorService.createVendor(req.body);

    res.status(201).json({
      success: true,
      message: 'Vendor created successfully',
      data: { vendor },
    });
  });

  getVendors = asyncHandler(async (req: Request, res: Response) => {
    const vendors = await vendorService.getVendors({
      service: req.query.service as ServiceCategory | undefined,
      isActive: req.query.isActive === undefined ? undefined : req.query.isActive === 'true',
    });

    res.status(200).json({
      success: true,
      data: { vendors },
    });
  });

  updateVendor = asyncHandler(async (req: Request, res: Response) => {
    const vendor = await vendorService.updateVendor(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Vendor updated successfully',
      data: { vendor },
    });
  });

  getPayments = asyncHandler(async (req: Request, res: Response) => {
    const result = await vendorService.getPayments(
      req.query.status as VendorPaymentStatus | undefined,
      {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
      },
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  markPaymentPaid = asyncHandler(async (req: Request, res: Response) => {
    const payment = await vendorService.markPaymentPaid(req.params.id, req.user!, req.body);

    res.status(200).json({
      success: true,
      message: 'Vendor payment marked as paid',
      data: { payment },
    });
  });
}

export const vendorController = new VendorController();
export default vendorController;
