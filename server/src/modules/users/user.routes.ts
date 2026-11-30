import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { validate, validateQuery } from '../../middleware/validation.middleware';
import { UserRoles } from './user.types';
import { userController } from './user.controller';
import { setRoleSchema, userQuerySchema } from './user.validation';

const router = Router();

// User management is admin-only
router.use(authenticate, authorize(UserRoles.ADMIN));

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management (admin only)
 */

/**
 * @swagger
 * /v1/users:
 *   get:
 *     summary: Search users by name or email (optional role filter)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', validateQuery(userQuerySchema), userController.list);

/**
 * @swagger
 * /v1/users/{id}/role:
 *   put:
 *     summary: Set a user's role (user or admin). Admins can't remove their own admin role.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 */
router.put('/:id/role', validate(setRoleSchema), userController.setRole);

export default router;
