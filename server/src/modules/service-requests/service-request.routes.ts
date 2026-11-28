import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { UserRoles } from '../users/user.types';
import { serviceRequestController } from './service-request.controller';
import {
  assignServiceRequestSchema,
  cancelServiceRequestSchema,
  completeServiceRequestSchema,
  createServiceRequestSchema,
  serviceRequestQuerySchema,
} from './service-request.validation';

const router = Router();
const adminOnly = [authenticate, authorize(UserRoles.ADMIN)];

/**
 * @swagger
 * tags:
 *   name: Service Requests
 *   description: Maintenance and facility-management jobs
 */

/**
 * @swagger
 * /v1/service-requests:
 *   post:
 *     summary: Raise a request. Tenants send tenancyId; landlords/admins send propertyId (and optional unitId)
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: List requests (admins see all; landlords see their properties')
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/',
  authenticate,
  validate(createServiceRequestSchema),
  serviceRequestController.create,
);
router.get(
  '/',
  authenticate,
  validateQuery(serviceRequestQuerySchema),
  serviceRequestController.getAll,
);

/**
 * @swagger
 * /v1/service-requests/mine:
 *   get:
 *     summary: Requests the logged-in user raised
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  '/mine',
  authenticate,
  validateQuery(serviceRequestQuerySchema),
  serviceRequestController.getMine,
);

/**
 * @swagger
 * /v1/service-requests/{id}:
 *   get:
 *     summary: Get one request (admin, the property's landlord, or whoever raised it)
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', authenticate, serviceRequestController.getById);

/**
 * @swagger
 * /v1/service-requests/{id}/assign:
 *   post:
 *     summary: Admin assigns a vendor (body - vendorId, scheduledDate)
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/assign',
  ...adminOnly,
  validate(assignServiceRequestSchema),
  serviceRequestController.assign,
);

/**
 * @swagger
 * /v1/service-requests/{id}/start:
 *   post:
 *     summary: Admin marks the job in progress
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 */
router.post('/:id/start', ...adminOnly, serviceRequestController.start);

/**
 * @swagger
 * /v1/service-requests/{id}/complete:
 *   post:
 *     summary: Admin completes the job (body - cost in naira, costBearer landlord|tenant|propease, completionNote)
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/complete',
  ...adminOnly,
  validate(completeServiceRequestSchema),
  serviceRequestController.complete,
);

/**
 * @swagger
 * /v1/service-requests/{id}/cancel:
 *   post:
 *     summary: Cancel a request (admin any time; the person who raised it while it's still open)
 *     tags: [Service Requests]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/cancel',
  authenticate,
  validate(cancelServiceRequestSchema),
  serviceRequestController.cancel,
);

export default router;
