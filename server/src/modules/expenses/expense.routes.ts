import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validateQuery } from '../../middleware/validation.middleware';
import { expenseController } from './expense.controller';
import { expenseQuerySchema } from './expense.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Expenses
 *   description: Property costs such as repairs (amounts in kobo)
 */

/**
 * @swagger
 * /v1/expenses:
 *   get:
 *     summary: List expenses (admins see all; landlords see their properties')
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: propertyId
 *         schema:
 *           type: string
 *       - in: query
 *         name: bearer
 *         schema:
 *           type: string
 *           enum: [landlord, tenant, propease]
 */
router.get('/', authenticate, validateQuery(expenseQuerySchema), expenseController.getExpenses);

export default router;
