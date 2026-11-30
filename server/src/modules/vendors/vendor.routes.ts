import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { UserRoles } from '../users/user.types';
import { markPaidSchema } from '../../utils/mark-paid';
import { vendorController } from './vendor.controller';
import {
  createVendorSchema,
  updateVendorSchema,
  vendorPaymentQuerySchema,
  vendorQuerySchema,
} from './vendor.validation';

const router = Router();

// Vendor management is admin-only
router.use(authenticate, authorize(UserRoles.ADMIN));

/**
 * @swagger
 * tags:
 *   name: Vendors
 *   description: Service providers and what PropEase owes them (admin only; amounts in kobo)
 */

/**
 * @swagger
 * /v1/vendors/payments:
 *   get:
 *     summary: List vendor payments
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, paid]
 */
router.get('/payments', validateQuery(vendorPaymentQuerySchema), vendorController.getPayments);

/**
 * @swagger
 * /v1/vendors/payments/{id}/mark-paid:
 *   post:
 *     summary: Record that a vendor was paid (body - reference, note)
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 */
router.post('/payments/:id/mark-paid', validate(markPaidSchema), vendorController.markPaymentPaid);

/**
 * @swagger
 * /v1/vendors:
 *   get:
 *     summary: List vendors, optionally by service or active status
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Add a vendor
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', validateQuery(vendorQuerySchema), vendorController.getVendors);
router.post('/', validate(createVendorSchema), vendorController.createVendor);

/**
 * @swagger
 * /v1/vendors/{id}:
 *   put:
 *     summary: Update a vendor (set isActive false to retire one)
 *     tags: [Vendors]
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id', validate(updateVendorSchema), vendorController.updateVendor);

export default router;
