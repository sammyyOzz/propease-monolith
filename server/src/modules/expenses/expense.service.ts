import { Types } from 'mongoose';
import expenseRepository from './expense.repository';
import { CostBearer, DeductionStatus, IExpense, IExpenseFilters } from './expense.types';
import payoutRepository from '../payouts/payout.repository';
import { getNetAmount } from '../payouts/payout.types';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { ownerScope } from '../../utils/owner-scope';

class ExpenseService {
  async create(data: Omit<IExpense, 'deductionStatus' | 'payout'>) {
    const expense = await expenseRepository.create({
      ...data,
      deductionStatus:
        data.bearer === CostBearer.LANDLORD
          ? DeductionStatus.PENDING
          : DeductionStatus.NOT_APPLICABLE,
    });

    if (data.bearer === CostBearer.LANDLORD) {
      await this.settleLandlordDeductions(data.property);
    }

    return expense;
  }

  /**
   * Take landlord-paid costs off the property's pending payouts, oldest first.
   * A cost only goes on a payout with enough left to cover it; otherwise it
   * waits for a later payout (this also runs whenever a new payout is created).
   */
  async settleLandlordDeductions(propertyId: Types.ObjectId) {
    const [expenses, payouts] = await Promise.all([
      expenseRepository.findAwaitingDeduction(propertyId),
      payoutRepository.findPendingForProperty(propertyId),
    ]);

    for (const expense of expenses) {
      const payout = payouts.find((p) => getNetAmount(p) >= expense.amount);
      if (!payout) continue;

      payout.deductions.push({
        expense: expense._id as Types.ObjectId,
        amount: expense.amount,
        description: expense.description,
      });
      await payout.save();

      expense.deductionStatus = DeductionStatus.DEDUCTED;
      expense.payout = payout._id as Types.ObjectId;
      await expense.save();
    }
  }

  /** Admins see all expenses; landlords see those for their properties. */
  async getExpenses(user: AuthenticatedUser, filters: IExpenseFilters, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const filter = { ...expenseRepository.buildFilter(filters), ...ownerScope(user, 'landlord') };
    const { data, total } = await expenseRepository.findAll(filter, skip, limit);

    return PaginationHelper.formatResponse(data, page, limit, total);
  }
}

export const expenseService = new ExpenseService();
export default expenseService;
