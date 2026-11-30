import tokenManager from '../../utils/token-manager';
import ApiError from '../../utils/api-error';
import redisService from '../../services/redis.service';
import { IUser, IUserDocument } from '../users/user.types';
import userRepository from '../users/user.repository';
import { omit } from '../../utils/omit';
import tenantService from '../tenants/tenant.service';

class AuthService {
  private async issueSession(user: IUserDocument) {
    const { accessToken, refreshToken } = tokenManager.generateTokenPair(
      String(user._id),
      user.email,
      user.role,
    );

    await redisService.setRefreshToken(
      String(user._id),
      refreshToken,
      tokenManager.getRefreshTokenTTL(),
    );

    const safeUser = omit(user.toObject(), ['password', '__v']);

    return {
      user: safeUser,
      tokens: { accessToken, refreshToken },
    };
  }

  async signup(userData: Partial<IUser>) {
    const existingUser = await userRepository.findByEmail(userData.email!);
    if (existingUser) {
      throw ApiError.conflict('Email already registered');
    }

    const user = await userRepository.createUser(userData);

    // Link any tenant records a landlord/admin already created with this email
    await tenantService.linkUserByEmail(String(user._id), user.email);

    return this.issueSession(user);
  }

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw ApiError.unauthorized('Invalid credentials');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid credentials');
    }

    return this.issueSession(user);
  }

  async setPassword(token: string, password: string) {
    const userId = await redisService.getPasswordSetupUserId(token);
    const user = userId ? await userRepository.findById(userId) : null;

    if (!user) {
      throw ApiError.badRequest('This link is invalid or has expired');
    }

    user.password = password;
    await user.save();
    await redisService.deletePasswordSetupToken(token);

    return this.issueSession(user);
  }

  async me(email: string) {
    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    const safeUser = omit(user.toObject(), ['password', '__v']);
    
    return safeUser
  };

  async refreshToken(oldRefreshToken: string) {
    const decoded = tokenManager.verifyToken(oldRefreshToken) as {
      userId: string;
      email: string;
    };

    const storedToken = await redisService.getRefreshToken(decoded.userId);
    if (!storedToken || storedToken !== oldRefreshToken) {
      throw ApiError.unauthorized('Invalid refresh token');
    }

    const user = await userRepository.findById(decoded.userId);
    if (!user) {
      throw ApiError.unauthorized('User not found');
    }

    const { tokens } = await this.issueSession(user);

    return tokens;
  }

  async logout(userId: string): Promise<void> {
    await redisService.deleteRefreshToken(userId);
  }
}

export const authService = new AuthService();
export default authService;
