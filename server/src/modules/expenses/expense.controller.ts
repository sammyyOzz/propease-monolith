import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import expenseService from './expense.service';
import { CostBearer } from './expense.types';

class ExpenseController {
  getExpenses = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      propertyId: req.query.propertyId as string | undefined,
      bearer: req.query.bearer as CostBearer | undefined,
    };
    const pagination = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
    };

    const result = await expenseService.getExpenses(req.user!, filters, pagination);

    res.status(200).json({
      success: true,
      data: result,
    });
  });
}

export const expenseController = new ExpenseController();
export default expenseController;
