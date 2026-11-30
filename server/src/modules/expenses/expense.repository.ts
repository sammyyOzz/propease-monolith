import { FilterQuery, Types } from 'mongoose';
import Expense from './expense.model';
import { DeductionStatus, IExpense, IExpenseDocument, IExpenseFilters } from './expense.types';

class ExpenseRepository {
  async create(data: Partial<IExpense>): Promise<IExpenseDocument> {
    return Expense.create(data);
  }

  async findAwaitingDeduction(propertyId: Types.ObjectId): Promise<IExpenseDocument[]> {
    return Expense.find({ property: propertyId, deductionStatus: DeductionStatus.PENDING }).sort({
      date: 1,
    });
  }

  async findAll(
    filter: FilterQuery<IExpense> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: IExpenseDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      Expense.find(filter)
        .populate('property', 'title')
        .populate('unit', 'name')
        .populate('vendor', 'name')
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      Expense.countDocuments(filter),
    ]);

    return { data, total };
  }

  buildFilter(filters: IExpenseFilters): FilterQuery<IExpense> {
    const filter: FilterQuery<IExpense> = {};

    if (filters.propertyId) {
      filter.property = new Types.ObjectId(filters.propertyId);
    }

    if (filters.bearer) {
      filter.bearer = filters.bearer;
    }

    return filter;
  }
}

export const expenseRepository = new ExpenseRepository();
export default expenseRepository;
