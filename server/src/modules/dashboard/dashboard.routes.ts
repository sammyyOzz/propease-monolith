import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validateQuery } from '../../middleware/validation.middleware';
import { UserRoles } from '../users/user.types';
import { dashboardController } from './dashboard.controller';
import { landlordSummaryQuerySchema, statementQuerySchema } from './dashboard.validation';

const router = Router();
const adminOnly = [authenticate, authorize(UserRoles.ADMIN)];

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Summaries and statements (amounts in kobo)
 */

/**
 * @swagger
 * /v1/dashboard/landlord:
 *   get:
 *     summary: Landlord numbers for one property (propertyId) or all of theirs - units, rent paid out/pending, expenses, inspections, documents
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  '/landlord',
  authenticate,
  validateQuery(landlordSummaryQuerySchema),
  dashboardController.landlordSummary,
);

/**
 * @swagger
 * /v1/dashboard/statement:
 *   get:
 *     summary: Income & expenditure statement (propertyId, or landlordId for admins; optional from/to dates)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  '/statement',
  authenticate,
  validateQuery(statementQuerySchema),
  dashboardController.statement,
);

/**
 * @swagger
 * /v1/dashboard/admin:
 *   get:
 *     summary: Admin overview - work queues, occupancy, money in/out and owed, recent properties
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 */
router.get('/admin', ...adminOnly, dashboardController.adminOverview);

/**
 * @swagger
 * /v1/dashboard/admin/overdue:
 *   get:
 *     summary: Overdue rent installments, oldest first
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 */
router.get('/admin/overdue', ...adminOnly, dashboardController.overdueRent);

export default router;
