import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { UserRoles } from '../users/user.types';
import { screeningController } from './screening.controller';
import {
  decideScreeningSchema,
  identityCheckSchema,
  openScreeningSchema,
  screeningQuerySchema,
  updateScreeningSchema,
} from './screening.validation';

const router = Router();
const adminOnly = [authenticate, authorize(UserRoles.ADMIN)];

/**
 * @swagger
 * tags:
 *   name: Screenings
 *   description: Background screening of applicants and tenants (admins run it; landlords can view)
 */

/**
 * @swagger
 * /v1/screenings:
 *   post:
 *     summary: Admin opens the screening for an application or tenant (returns the existing one if any)
 *     tags: [Screenings]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: List screenings (admins see all; landlords see their properties')
 *     tags: [Screenings]
 *     security:
 *       - bearerAuth: []
 */
router.post('/', ...adminOnly, validate(openScreeningSchema), screeningController.open);
router.get('/', authenticate, validateQuery(screeningQuerySchema), screeningController.getAll);

/**
 * @swagger
 * /v1/screenings/{id}:
 *   get:
 *     summary: Get one screening (admin or the property's landlord)
 *     tags: [Screenings]
 *     security:
 *       - bearerAuth: []
 *   put:
 *     summary: Admin records manual checks (employment, previousLandlord, guarantor), documents and notes
 *     tags: [Screenings]
 *     security:
 *       - bearerAuth: []
 */
router.get('/:id', authenticate, screeningController.getById);
router.put('/:id', ...adminOnly, validate(updateScreeningSchema), screeningController.update);

/**
 * @swagger
 * /v1/screenings/{id}/identity-check:
 *   post:
 *     summary: Admin runs a NIN or BVN check with the identity provider (only the last 4 digits are stored)
 *     tags: [Screenings]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/identity-check',
  ...adminOnly,
  validate(identityCheckSchema),
  screeningController.runIdentityCheck,
);

/**
 * @swagger
 * /v1/screenings/{id}/decision:
 *   post:
 *     summary: Admin passes or fails the screening
 *     tags: [Screenings]
 *     security:
 *       - bearerAuth: []
 */
router.post(
  '/:id/decision',
  ...adminOnly,
  validate(decideScreeningSchema),
  screeningController.decide,
);

export default router;
