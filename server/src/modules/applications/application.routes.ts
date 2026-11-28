import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { UserRoles } from '../users/user.types';
import { applicationController } from './application.controller';
import {
  applicationQuerySchema,
  approveApplicationSchema,
  createApplicationSchema,
  paginationQuerySchema,
  rejectApplicationSchema,
} from './application.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Applications
 *   description: Rental applications for vacant units
 */

/**
 * @swagger
 * /v1/applications:
 *   post:
 *     summary: Apply to rent a vacant unit (applicant's personal details go in `profile`)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Application submitted
 *       400:
 *         description: Unit/property not available, or applicant owns the property
 *       409:
 *         description: Applicant already has a pending application for this unit
 */
router.post('/', authenticate, validate(createApplicationSchema), applicationController.apply);

/**
 * @swagger
 * /v1/applications/mine:
 *   get:
 *     summary: Get the logged-in user's applications
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  '/mine',
  authenticate,
  validateQuery(paginationQuerySchema),
  applicationController.getMyApplications,
);

/**
 * @swagger
 * /v1/applications:
 *   get:
 *     summary: List applications (admins see all; landlords see those on their properties)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: propertyId
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected, withdrawn]
 */
router.get(
  '/',
  authenticate,
  validateQuery(applicationQuerySchema),
  applicationController.getApplications,
);

/**
 * @swagger
 * /v1/applications/{id}/withdraw:
 *   post:
 *     summary: Withdraw one of your own pending applications
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:id/withdraw', authenticate, applicationController.withdraw);

/**
 * @swagger
 * /v1/applications/{id}/approve:
 *   post:
 *     summary: Admin approves an application, creating the tenant with the given lease dates
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/approve',
  authenticate,
  authorize(UserRoles.ADMIN),
  validate(approveApplicationSchema),
  applicationController.approve,
);

/**
 * @swagger
 * /v1/applications/{id}/reject:
 *   post:
 *     summary: Admin rejects an application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/reject',
  authenticate,
  authorize(UserRoles.ADMIN),
  validate(rejectApplicationSchema),
  applicationController.reject,
);

export default router;
