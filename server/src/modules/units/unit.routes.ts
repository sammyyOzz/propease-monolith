import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { unitController } from './unit.controller';
import {
  createUnitSchema,
  updateUnitSchema,
  unitQuerySchema,
  availableUnitsQuerySchema,
} from './unit.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Units
 *   description: Unit management endpoints
 */

/**
 * @swagger
 * /v1/units/available:
 *   get:
 *     summary: Public list of vacant units (with media) for a listed property
 *     tags: [Units]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: propertyId
 *         required: true
 *         schema:
 *           type: string
 */
router.get('/available', validateQuery(availableUnitsQuerySchema), unitController.getAvailableUnits);

/**
 * @swagger
 * /v1/units:
 *   get:
 *     summary: Get all units for a property
 *     tags: [Units]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: propertyId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [vacant, occupied]
 *     responses:
 *       200:
 *         description: List of units
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the owner
 */
router.get(
  '/',
  authenticate,
  validateQuery(unitQuerySchema),
  unitController.getUnitsByProperty,
);

/**
 * @swagger
 * /v1/units/vacant:
 *   get:
 *     summary: Get only vacant units for a property
 *     tags: [Units]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: propertyId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of vacant units
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the owner
 */
router.get(
  '/vacant',
  authenticate,
  validateQuery(unitQuerySchema),
  unitController.getVacantUnits,
);

/**
 * @swagger
 * /v1/units:
 *   post:
 *     summary: Create a new unit
 *     tags: [Units]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - propertyId
 *             properties:
 *               name:
 *                 type: string
 *               floor:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [vacant, occupied]
 *               propertyId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Unit created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the owner
 */
router.post(
  '/',
  authenticate,
  validate(createUnitSchema),
  unitController.createUnit,
);

/**
 * @swagger
 * /v1/units/{id}:
 *   put:
 *     summary: Update a unit
 *     tags: [Units]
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
 *               name:
 *                 type: string
 *               floor:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [vacant, occupied]
 *     responses:
 *       200:
 *         description: Unit updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the owner
 *       404:
 *         description: Unit not found
 */
router.put(
  '/:id',
  authenticate,
  validate(updateUnitSchema),
  unitController.updateUnit,
);

/**
 * @swagger
 * /v1/units/{id}:
 *   delete:
 *     summary: Delete a unit
 *     tags: [Units]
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
 *         description: Unit deleted successfully
 *       400:
 *         description: Cannot delete occupied unit
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the owner
 *       404:
 *         description: Unit not found
 */
router.delete(
  '/:id',
  authenticate,
  unitController.deleteUnit,
);

export default router;
