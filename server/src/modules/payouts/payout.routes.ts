import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { UserRoles } from '../users/user.types';
import { payoutController } from './payout.controller';
import { payoutQuerySchema } from './payout.validation';
import { markPaidSchema } from '../../utils/mark-paid';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Payouts
 *   description: Rent owed to landlords (amounts in kobo)
 */

/**
 * @swagger
 * /v1/payouts:
 *   get:
 *     summary: List payouts (admins see all; landlords see their own)
 *     tags: [Payouts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, paid]
 *       - in: query
 *         name: propertyId
 *         schema:
 *           type: string
 */
router.get('/', authenticate, validateQuery(payoutQuerySchema), payoutController.getPayouts);

/**
 * @swagger
 * /v1/payouts/{id}/mark-paid:
 *   post:
 *     summary: Admin records that a payout was sent to the landlord
 *     tags: [Payouts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reference]
 *             properties:
 *               reference:
 *                 type: string
 *                 description: Bank transfer reference
 *               note:
 *                 type: string
 */
router.post(
  '/:id/mark-paid',
  authenticate,
  authorize(UserRoles.ADMIN),
  validate(markPaidSchema),
  payoutController.markPaid,
);

export default router;
