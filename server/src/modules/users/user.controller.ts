import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import userService from './user.service';
import { UserRoles } from './user.types';

class UserController {
  list = asyncHandler(async (req: Request, res: Response) => {
    const result = await userService.list(
      {
        search: req.query.search as string | undefined,
        role: req.query.role as UserRoles | undefined,
      },
      {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 20,
      },
    );

    res.status(200).json({ success: true, data: result });
  });

  setRole = asyncHandler(async (req: Request, res: Response) => {
    const user = await userService.setRole(req.user!, req.params.id, req.body.role);

    res.status(200).json({ success: true, message: 'Role updated', data: { user } });
  });
}

export const userController = new UserController();
export default userController;
