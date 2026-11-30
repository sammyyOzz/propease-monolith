import { AuthenticatedUser } from '../middleware/auth.middleware';
import { UserRoles } from '../modules/users/user.types';
import { castToObjectId } from './cast-to-object-id';

/**
 * Query filter that limits results to records owned by the user.
 * Admins manage every record, so they get no restriction.
 */
export const ownerScope = (user: AuthenticatedUser, field: string = 'owner') =>
  user.role === UserRoles.ADMIN ? {} : { [field]: castToObjectId(user.userId) };
