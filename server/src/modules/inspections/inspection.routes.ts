import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { UserRoles } from '../users/user.types';
import { inspectionController } from './inspection.controller';
import {
  cancelInspectionSchema,
  inspectionQuerySchema,
  requestInspectionSchema,
  scheduleInspectionSchema,
  submitReportSchema,
} from './inspection.validation';

const router = Router();
const adminOnly = [authenticate, authorize(UserRoles.ADMIN)];

/**
 * @swagger
 * tags:
 *   name: Inspections
 *   description: Property inspections and reports for landlords
 */

/**
 * @swagger
 * /v1/inspections:
 *   post:
 *     summary: Request an inspection of a property (or one unit) - body propertyId, unitId, preferredDate, notes
 *     tags: [Inspections]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: List inspections (admins see all; landlords see their properties')
 *     tags: [Inspections]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', authenticate, validate(requestInspectionSchema), inspectionController.request);
router.get('/', authenticate, validateQuery(inspectionQuerySchema), inspectionController.getAll);

/**
 * @swagger
 * /v1/inspections/{id}:
 *   get:
 *     summary: Get one inspection with its report (admin or the property's landlord)
 *     tags: [Inspections]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', authenticate, inspectionController.getById);

/**
 * @swagger
 * /v1/inspections/{id}/schedule:
 *   post:
 *     summary: Admin sets or changes the visit date and inspector
 *     tags: [Inspections]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/schedule',
  ...adminOnly,
  validate(scheduleInspectionSchema),
  inspectionController.schedule,
);

/**
 * @swagger
 * /v1/inspections/{id}/report:
 *   post:
 *     summary: Admin submits the report (summary, condition, findings, media), completing the inspection
 *     tags: [Inspections]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/report',
  ...adminOnly,
  validate(submitReportSchema),
  inspectionController.submitReport,
);

/**
 * @swagger
 * /v1/inspections/{id}/cancel:
 *   post:
 *     summary: Cancel an inspection (admin any time before the report; landlord until it's scheduled)
 *     tags: [Inspections]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/cancel',
  authenticate,
  validate(cancelInspectionSchema),
  inspectionController.cancel,
);

export default router;
