import { Types } from 'mongoose';
import dashboardRepository from './dashboard.repository';
import propertyRepository from '../properties/property.repository';
import { UserRoles } from '../users/user.types';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import ApiError from '../../utils/api-error';

interface IStatementQuery {
  propertyId?: string;
  /** Admins: a landlord's statement across all their properties */
  landlordId?: string;
  from?: Date;
  to?: Date;
}

export interface IStatementLine {
  date: Date;
  kind: 'income' | 'expense';
  description: string;
  property: string;
  /** kobo */
  amount: number;
  /** Income only: whether PropEase has paid this rent out yet */
  payoutStatus?: string;
}

const dateRange = (field: string, from?: Date, to?: Date) =>
  from || to ? { [field]: { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) } } : {};

const titleOf = (ref: unknown) => (ref as { title?: string })?.title ?? '';
const nameOf = (ref: unknown) => (ref as { name?: string })?.name;

class DashboardService {
  /** The landlord's numbers for one property, or across all of theirs. */
  async landlordSummary(user: AuthenticatedUser, propertyId?: string) {
    const propertyIds = await this.landlordPropertyIds(user, propertyId);
    const scope = { property: { $in: propertyIds } };

    const [units, rent, maintenanceExpenses, openInspections, recentInspections, documents] =
      await Promise.all([
        dashboardRepository.unitOccupancy(propertyIds),
        dashboardRepository.payoutTotals(scope),
        dashboardRepository.landlordExpenses(propertyIds),
        dashboardRepository.openInspectionCount(propertyIds),
        dashboardRepository.recentInspections(propertyIds),
        dashboardRepository.documentCount(propertyIds),
      ]);

    return {
      properties: propertyIds.length,
      units,
      rent,
      maintenanceExpenses,
      inspections: { open: openInspections, recent: recentInspections },
      documents,
    };
  }

  /**
   * Income & expenditure statement for a landlord: rent owed for each period
   * (income) and the repair costs they pay (expenditure), with totals.
   */
  async statement(user: AuthenticatedUser, { propertyId, landlordId, from, to }: IStatementQuery) {
    let scope: Record<string, unknown>;

    if (propertyId) {
      const property = await propertyRepository.findManageable(propertyId, user);
      if (!property) throw ApiError.notFound('Property not found');
      scope = { property: property._id };
    } else if (user.role === UserRoles.ADMIN) {
      if (!landlordId) throw ApiError.badRequest('Choose a property or a landlord');
      scope = { landlord: new Types.ObjectId(landlordId) };
    } else {
      scope = { landlord: new Types.ObjectId(user.userId) };
    }

    const [payouts, expenses] = await Promise.all([
      dashboardRepository.statementPayouts({ ...scope, ...dateRange('periodStart', from, to) }),
      dashboardRepository.statementExpenses({ ...scope, ...dateRange('date', from, to) }),
    ]);

    const lines: IStatementLine[] = [
      ...payouts.map((payout) => ({
        date: payout.periodStart,
        kind: 'income' as const,
        description: `Rent${nameOf(payout.unit) ? ` — ${nameOf(payout.unit)}` : ''}`,
        property: titleOf(payout.property),
        amount: payout.amount,
        payoutStatus: payout.status,
      })),
      ...expenses.map((expense) => ({
        date: expense.date,
        kind: 'expense' as const,
        description: `${expense.description}${
          nameOf(expense.unit) ? ` — ${nameOf(expense.unit)}` : ''
        }`,
        property: titleOf(expense.property),
        amount: expense.amount,
      })),
    ].sort((a, b) => a.date.getTime() - b.date.getTime());

    const income = lines.filter((l) => l.kind === 'income').reduce((t, l) => t + l.amount, 0);
    const expenditure = lines.filter((l) => l.kind === 'expense').reduce((t, l) => t + l.amount, 0);

    return { lines, totals: { income, expenditure, net: income - expenditure } };
  }

  async adminOverview() {
    const now = new Date();
    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

    const [queues, finances, units, recentProperties] = await Promise.all([
      dashboardRepository.adminQueues(),
      dashboardRepository.adminFinances(startOfMonth),
      dashboardRepository.unitOccupancy(null),
      dashboardRepository.recentProperties(),
    ]);

    return { queues, finances, units, recentProperties };
  }

  async overdueRent() {
    return dashboardRepository.overdueInstallments();
  }

  private async landlordPropertyIds(user: AuthenticatedUser, propertyId?: string) {
    if (propertyId) {
      const property = await propertyRepository.findManageable(propertyId, user);
      if (!property) throw ApiError.notFound('Property not found');
      return [property._id as Types.ObjectId];
    }
    return (await propertyRepository.findIds({
      owner: new Types.ObjectId(user.userId),
    })) as Types.ObjectId[];
  }
}

export const dashboardService = new DashboardService();
export default dashboardService;
