import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import documentService from './document.service';

class DocumentController {
  upload = asyncHandler(async (req: Request, res: Response) => {
    const document = await documentService.upload(req.user!, req.body);

    res.status(201).json({ success: true, message: 'Document uploaded', data: { document } });
  });

  getAll = asyncHandler(async (req: Request, res: Response) => {
    const { propertyId, tenancyId } = req.query as { propertyId?: string; tenancyId?: string };

    const documents = tenancyId
      ? await documentService.getForTenancy(req.user!, tenancyId)
      : await documentService.getForProperty(req.user!, propertyId!);

    res.status(200).json({ success: true, data: { documents } });
  });

  delete = asyncHandler(async (req: Request, res: Response) => {
    await documentService.delete(req.params.id, req.user!);

    res.status(200).json({ success: true, message: 'Document deleted' });
  });
}

export const documentController = new DocumentController();
export default documentController;
