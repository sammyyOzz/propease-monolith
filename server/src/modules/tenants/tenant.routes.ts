import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import { tenantController } from './tenant.controller';
import {
  createTenantSchema,
  updateTenantSchema,
} from './tenant.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Tenants
 *   description: Tenant management endpoints
 */

/**
 * @swagger
 * /v1/tenants/mine:
 *   get:
 *     summary: Get tenancies linked to the logged-in user (the user is the tenant)
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 */
router.get('/mine', authenticate, tenantController.getMyTenancies);

/**
 * @swagger
 * /v1/tenants/mine/{id}:
 *   get:
 *     summary: Get one of the logged-in user's tenancies
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 */
router.get('/mine/:id', authenticate, tenantController.getMyTenancyById);

/**
 * @swagger
 * /v1/tenants/{id}/account:
 *   post:
 *     summary: Create a user account for a tenant and return a one-time password setup token
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Account created (setupToken returned) or linked to an existing user (setupToken null)
 *       409:
 *         description: Tenant already has an account
 */
router.post('/:id/account', authenticate, tenantController.createAccount);

/**
 * @swagger
 * /v1/tenants:
 *   get:
 *     summary: Get all tenants belonging to the logged-in user
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of tenants
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     tenants:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Tenant'
 *       401:
 *         description: Unauthorized
 */
router.get(
  '/',
  authenticate,
  tenantController.getTenants,
);

/**
 * @swagger
 * /v1/tenants/{id}:
 *   get:
 *     summary: Get a single tenant by ID
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tenant details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     tenant:
 *                       $ref: '#/components/schemas/Tenant'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tenant not found
 */
router.get(
  '/:id',
  authenticate,
  tenantController.getTenantById,
);

/**
 * @swagger
 * /v1/tenants:
 *   post:
 *     summary: Create a new tenant
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - dateOfBirth
 *               - gender
 *               - nationality
 *               - email
 *               - phone
 *               - residentialAddress
 *               - emergencyContact
 *               - property
 *               - unit
 *               - leaseStartDate
 *               - leaseEndDate
 *               - moveInDate
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *               nationality:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               residentialAddress:
 *                 type: object
 *                 properties:
 *                   country:
 *                     type: string
 *                   state:
 *                     type: string
 *                   lga:
 *                     type: string
 *               emergencyContact:
 *                 type: object
 *                 properties:
 *                   firstName:
 *                     type: string
 *                   lastName:
 *                     type: string
 *                   relationship:
 *                     type: string
 *                   phone:
 *                     type: string
 *                   email:
 *                     type: string
 *               guarantor:
 *                 type: object
 *                 properties:
 *                   firstName:
 *                     type: string
 *                   lastName:
 *                     type: string
 *                   relationship:
 *                     type: string
 *                   phone:
 *                     type: string
 *                   email:
 *                     type: string
 *               property:
 *                 type: string
 *               unit:
 *                 type: string
 *               leaseStartDate:
 *                 type: string
 *                 format: date
 *               leaseEndDate:
 *                 type: string
 *                 format: date
 *               moveInDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Tenant created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Property or unit not found
 */
router.post(
  '/',
  authenticate,
  validate(createTenantSchema),
  tenantController.createTenant,
);

/**
 * @swagger
 * /v1/tenants/{id}:
 *   put:
 *     summary: Update a tenant
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *               nationality:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               residentialAddress:
 *                 type: object
 *                 properties:
 *                   country:
 *                     type: string
 *                   state:
 *                     type: string
 *                   lga:
 *                     type: string
 *               emergencyContact:
 *                 type: object
 *                 properties:
 *                   firstName:
 *                     type: string
 *                   lastName:
 *                     type: string
 *                   relationship:
 *                     type: string
 *                   phone:
 *                     type: string
 *                   email:
 *                     type: string
 *               guarantor:
 *                 type: object
 *               property:
 *                 type: string
 *               unit:
 *                 type: string
 *               leaseStartDate:
 *                 type: string
 *                 format: date
 *               leaseEndDate:
 *                 type: string
 *                 format: date
 *               moveInDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Tenant updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tenant not found
 */
router.put(
  '/:id',
  authenticate,
  validate(updateTenantSchema),
  tenantController.updateTenant,
);

/**
 * @swagger
 * /v1/tenants/{id}:
 *   delete:
 *     summary: Delete a tenant
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tenant deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tenant not found
 */
router.delete(
  '/:id',
  authenticate,
  tenantController.deleteTenant,
);

export default router;
