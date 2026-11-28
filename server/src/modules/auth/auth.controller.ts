import { Request, Response } from 'express';
import { authService } from './auth.service';
import asyncHandler from '../../utils/async-handler';

class AuthController {
  signup = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.signup(req.body);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: result.user,
        tokens: result.tokens,
      },
    });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: result.user,
        tokens: result.tokens,
      },
    });
  });

  setPassword = asyncHandler(async (req: Request, res: Response) => {
    const { token, password } = req.body;
    const result = await authService.setPassword(token, password);

    res.status(200).json({
      success: true,
      message: 'Password set successfully',
      data: {
        user: result.user,
        tokens: result.tokens,
      },
    });
  });

  me = asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.me(req.user!.email);

    res.status(200).json({
      success: true,
      message: 'Get auth user successful',
      data: {
        user
      },
    });
  });

  refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const tokens = await authService.refreshToken(refreshToken);

    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: { tokens },
    });
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    await authService.logout(req.user!.userId);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  });
}

export const authController = new AuthController();
