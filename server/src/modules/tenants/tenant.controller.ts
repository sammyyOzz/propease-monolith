import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import tenantService from './tenant.service';

class TenantController {
  createTenant = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;

    const tenant = await tenantService.createTenant(user, req.body);

    res.status(201).json({
      success: true,
      message: 'Tenant created successfully',
      data: { tenant },
    });
  });

  getTenants = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;

    const tenants = await tenantService.getTenantsByOwner(user);

    res.status(200).json({
      success: true,
      data: { tenants },
    });
  });

  getTenantById = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;
    const { id } = req.params;

    const tenant = await tenantService.getTenantById(id, user);

    res.status(200).json({
      success: true,
      data: { tenant },
    });
  });

  updateTenant = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;
    const { id } = req.params;

    const tenant = await tenantService.updateTenant(id, user, req.body);

    res.status(200).json({
      success: true,
      message: 'Tenant updated successfully',
      data: { tenant },
    });
  });

  deleteTenant = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;
    const { id } = req.params;

    await tenantService.deleteTenant(id, user);

    res.status(200).json({
      success: true,
      message: 'Tenant deleted successfully',
    });
  });
}

export const tenantController = new TenantController();
export default tenantController;
