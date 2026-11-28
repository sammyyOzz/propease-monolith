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

  getMyTenancies = asyncHandler(async (req: Request, res: Response) => {
    const tenancies = await tenantService.getMyTenancies(req.user!.userId);

    res.status(200).json({
      success: true,
      data: { tenancies },
    });
  });

  getMyTenancyById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const tenancy = await tenantService.getMyTenancyById(id, req.user!.userId);

    res.status(200).json({
      success: true,
      data: { tenancy },
    });
  });

  createAccount = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const result = await tenantService.createAccount(id, req.user!);

    res.status(201).json({
      success: true,
      message: result.linkedExistingUser
        ? 'Tenant linked to an existing user account'
        : 'Tenant account created',
      data: result,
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
