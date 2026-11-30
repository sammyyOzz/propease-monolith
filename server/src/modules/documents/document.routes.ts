import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { documentController } from './document.controller';
import { documentQuerySchema, uploadDocumentSchema } from './document.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Documents
 *   description: Leases, agreements and other files kept against a property or tenancy
 */

/**
 * @swagger
 * /v1/documents:
 *   post:
 *     summary: Upload a document. Landlords/admins send propertyId (and optional tenantId, visibility); tenants send tenancyId
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: List documents for a property (landlord/admin) or a tenancy (tenant)
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authenticate, validate(uploadDocumentSchema), documentController.upload);
router.get('/', authenticate, validateQuery(documentQuerySchema), documentController.getAll);

/**
 * @swagger
 * /v1/documents/{id}:
 *   delete:
 *     summary: Delete a document (admins any; others only their own uploads)
 *     tags: [Documents]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', authenticate, documentController.delete);

export default router;
