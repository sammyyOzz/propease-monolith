import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import propertyService from './property.service';

class PropertyController {
  createProperty = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const files = req.files as Express.Multer.File[] | undefined;

    const property = await propertyService.createProperty(userId, req.body, files);

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: { property },
    });
  });

  getMyProperties = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const result = await propertyService.getMyProperties(userId, { page, limit });

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  getPublicProperties = asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    const filters = {
      location: req.query.location as string | undefined,
      minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
      maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
      bedrooms: req.query.bedrooms ? parseInt(req.query.bedrooms as string) : undefined,
      bathrooms: req.query.bathrooms ? parseFloat(req.query.bathrooms as string) : undefined,
    };

    const result = await propertyService.getPublicProperties(filters, { page, limit });

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  getPropertyById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const property = await propertyService.getPropertyById(id);

    res.status(200).json({
      success: true,
      data: { property },
    });
  });

  updateProperty = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;
    const files = req.files as Express.Multer.File[] | undefined;

    const property = await propertyService.updateProperty(id, userId, req.body, files);

    res.status(200).json({
      success: true,
      message: 'Property updated successfully',
      data: { property },
    });
  });

  deleteProperty = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    await propertyService.deleteProperty(id, userId);

    res.status(200).json({
      success: true,
      message: 'Property deleted successfully',
    });
  });
}

export const propertyController = new PropertyController();
export default propertyController;
