import userRepository from './user.repository';
import { UserRoles } from './user.types';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import ApiError from '../../utils/api-error';
import { omit } from '../../utils/omit';

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class UserService {
  /** Admins search users by name or email, optionally by role. */
  async list({ search, role }: { search?: string; role?: UserRoles }, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const pattern = search ? new RegExp(escapeRegex(search.trim()), 'i') : null;
    const filter = {
      ...(role ? { role } : {}),
      ...(pattern
        ? { $or: [{ firstName: pattern }, { lastName: pattern }, { email: pattern }] }
        : {}),
    };

    const { data, total } = await userRepository.findAll(filter, skip, limit);
    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  /** Make someone an admin (or a regular user). Takes effect at their next token refresh. */
  async setRole(admin: AuthenticatedUser, userId: string, role: UserRoles) {
    if (userId === admin.userId && role !== UserRoles.ADMIN) {
      throw ApiError.badRequest('You cannot remove your own admin access');
    }

    const user = await userRepository.updateRole(userId, role);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    return omit(user.toObject(), ['password', '__v']);
  }
}

export const userService = new UserService();
export default userService;
