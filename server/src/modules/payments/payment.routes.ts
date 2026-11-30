import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { paymentController } from './payment.controller';
import {
  createInvoiceSchema,
  invoiceQuerySchema,
  myInvoicesQuerySchema,
  quoteQuerySchema,
} from './payment.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: Rent invoices, installment plans and Paystack payments (amounts in kobo)
 */

/**
 * @swagger
 * /v1/payments/plans:
 *   get:
 *     summary: Available payment frequencies and the installment interest rate
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 */
router.get('/plans', authenticate, paymentController.getPlans);

/**
 * @swagger
 * /v1/payments/quote:
 *   get:
 *     summary: Preview the installment schedule for a tenancy's next rent period
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: tenancyId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: frequency
 *         required: true
 *         schema:
 *           type: string
 *           enum: [full, bi-annual, every-4-months, quarterly, monthly]
 */
router.get('/quote', authenticate, validateQuery(quoteQuerySchema), paymentController.getQuote);

/**
 * @swagger
 * /v1/payments/invoices:
 *   post:
 *     summary: Tenant chooses a payment plan, creating the invoice for the next rent period
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/invoices',
  authenticate,
  validate(createInvoiceSchema),
  paymentController.createInvoice,
);

/**
 * @swagger
 * /v1/payments/invoices/mine:
 *   get:
 *     summary: Invoices for one of the logged-in user's tenancies
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  '/invoices/mine',
  authenticate,
  validateQuery(myInvoicesQuerySchema),
  paymentController.getMyInvoices,
);

/**
 * @swagger
 * /v1/payments/history:
 *   get:
 *     summary: Successful payments (receipts) for one of the logged-in user's tenancies
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  '/history',
  authenticate,
  validateQuery(myInvoicesQuerySchema),
  paymentController.getPaymentHistory,
);

/**
 * @swagger
 * /v1/payments/invoices:
 *   get:
 *     summary: List invoices (admins see all; landlords see their properties')
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  '/invoices',
  authenticate,
  validateQuery(invoiceQuerySchema),
  paymentController.getInvoices,
);

/**
 * @swagger
 * /v1/payments/invoices/{id}/installments/{installmentId}/pay:
 *   post:
 *     summary: Start a Paystack checkout for the next unpaid installment
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns authorizationUrl to redirect the payer to, and the reference
 */
router.post(
  '/invoices/:id/installments/:installmentId/pay',
  authenticate,
  paymentController.payInstallment,
);

/**
 * @swagger
 * /v1/payments/verify/{reference}:
 *   get:
 *     summary: Confirm a payment after returning from Paystack checkout
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 */
router.get('/verify/:reference', authenticate, paymentController.verifyPayment);

/**
 * @swagger
 * /v1/payments/webhook:
 *   post:
 *     summary: Paystack webhook (verified with the x-paystack-signature header)
 *     tags: [Payments]
 *     security: []
 */
router.post('/webhook', paymentController.webhook);

export default router;
