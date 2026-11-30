import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import unitService from './unit.service';

class UnitController {
  createUnit = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;

    const unit = await unitService.createUnit(user, req.body);

    res.status(201).json({
      success: true,
      message: 'Unit created successfully',
      data: { unit },
    });
  });

  getUnitsByProperty = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;
    const filters = {
      propertyId: req.query.propertyId as string,
      status: req.query.status as 'vacant' | 'occupied' | undefined,
    };

    const units = await unitService.getUnitsByProperty(user, filters);

    res.status(200).json({
      success: true,
      data: { units },
    });
  });

  getVacantUnits = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;
    const propertyId = req.query.propertyId as string;

    const units = await unitService.getVacantUnitsByProperty(user, propertyId);

    res.status(200).json({
      success: true,
      data: { units },
    });
  });

  getAvailableUnits = asyncHandler(async (req: Request, res: Response) => {
    const units = await unitService.getAvailableUnits(req.query.propertyId as string);

    res.status(200).json({
      success: true,
      data: { units },
    });
  });

  updateUnit = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;
    const { id } = req.params;

    const unit = await unitService.updateUnit(id, user, req.body);

    res.status(200).json({
      success: true,
      message: 'Unit updated successfully',
      data: { unit },
    });
  });

  deleteUnit = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user!;
    const { id } = req.params;

    await unitService.deleteUnit(id, user);

    res.status(200).json({
      success: true,
      message: 'Unit deleted successfully',
    });
  });
}

export const unitController = new UnitController();
export default unitController;
