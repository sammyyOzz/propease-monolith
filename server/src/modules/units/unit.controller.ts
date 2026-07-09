import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import unitService from './unit.service';

class UnitController {
  createUnit = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const unit = await unitService.createUnit(userId, req.body);

    res.status(201).json({
      success: true,
      message: 'Unit created successfully',
      data: { unit },
    });
  });

  getUnitsByProperty = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const filters = {
      propertyId: req.query.propertyId as string,
      status: req.query.status as 'vacant' | 'occupied' | undefined,
    };

    const units = await unitService.getUnitsByProperty(userId, filters);

    res.status(200).json({
      success: true,
      data: { units },
    });
  });

  getVacantUnits = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const propertyId = req.query.propertyId as string;

    const units = await unitService.getVacantUnitsByProperty(userId, propertyId);

    res.status(200).json({
      success: true,
      data: { units },
    });
  });

  updateUnit = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const unit = await unitService.updateUnit(id, userId, req.body);

    res.status(200).json({
      success: true,
      message: 'Unit updated successfully',
      data: { unit },
    });
  });

  deleteUnit = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    await unitService.deleteUnit(id, userId);

    res.status(200).json({
      success: true,
      message: 'Unit deleted successfully',
    });
  });
}

export const unitController = new UnitController();
export default unitController;
