import { Model, PipelineStage, Types } from 'mongoose';
import Unit from '../units/unit.model';
import Property from '../properties/property.model';
import Payout from '../payouts/payout.model';
import Expense from '../expenses/expense.model';
import Invoice from '../payments/invoice.model';
import Payment from '../payments/payment.model';
import Inspection from '../inspections/inspection.model';
import PropertyDocument from '../documents/document.model';
import Application from '../applications/application.model';
import Screening from '../screenings/screening.model';
import ServiceRequest from '../service-requests/service-request.model';
import Tenant from '../tenants/tenant.model';
import { VendorPayment } from '../vendors/vendor.model';
import { CostBearer } from '../expenses/expense.types';
import { InstallmentStatus, InvoiceStatus, PaymentStatus } from '../payments/payment.types';
import { PayoutStatus } from '../payouts/payout.types';
import { InspectionStatus } from '../inspections/inspection.types';

type Match = Record<string, unknown>;

/** What's left to pay the landlord after deductions (mirrors getNetAmount). */
const NET_PAYOUT = { $subtract: ['$amount', { $sum: '$deductions.amount' }] };

/** { [groupValue]: { count, total } } for a collection, optionally summing an expression. */
const groupTotals = async (
  model: Model<any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  match: Match,
  groupBy: string | null,
  sum: unknown = 0,
): Promise<Record<string, { count: number; total: number }>> => {
  const rows = await model.aggregate([
    { $match: match },
    { $group: { _id: groupBy, count: { $sum: 1 }, total: { $sum: sum } } },
  ]);
  return Object.fromEntries(rows.map((r) => [String(r._id), { count: r.count, total: r.total }]));
};

const totalOf = (rows: Record<string, { count: number; total: number }>, key = 'null') =>
  rows[key] ?? { count: 0, total: 0 };

/** Pending installments that were due before now, one row each. */
const overdueInstallmentsPipeline = (match: Match): PipelineStage[] => [
  { $match: { ...match, status: { $ne: InvoiceStatus.PAID } } },
  { $unwind: '$installments' },
  {
    $match: {
      'installments.status': InstallmentStatus.PENDING,
      'installments.dueDate': { $lt: new Date() },
    },
  },
];

class DashboardRepository {
  async unitOccupancy(propertyIds: Types.ObjectId[] | null) {
    const rows = await groupTotals(
      Unit,
      propertyIds ? { property: { $in: propertyIds } } : {},
      '$status',
    );
    const occupied = totalOf(rows, 'occupied').count;
    const vacant = totalOf(rows, 'vacant').count;
    return { total: occupied + vacant, occupied, vacant };
  }

  /** Rent owed to landlords: gross, already paid out (net), still pending (net). */
  async payoutTotals(match: Match) {
    const rows = await groupTotals(Payout, match, '$status', NET_PAYOUT);
    const gross = await groupTotals(Payout, match, null, '$amount');
    return {
      rentDue: totalOf(gross).total,
      paidOut: totalOf(rows, PayoutStatus.PAID).total,
      pendingPayout: totalOf(rows, PayoutStatus.PENDING).total,
      pendingPayoutCount: totalOf(rows, PayoutStatus.PENDING).count,
    };
  }

  async landlordExpenses(propertyIds: Types.ObjectId[]) {
    const rows = await groupTotals(
      Expense,
      { property: { $in: propertyIds }, bearer: CostBearer.LANDLORD },
      null,
      '$amount',
    );
    return totalOf(rows).total;
  }

  async recentInspections(propertyIds: Types.ObjectId[], limit = 3) {
    return Inspection.find({ property: { $in: propertyIds }, status: InspectionStatus.COMPLETED })
      .select('property unit report.condition report.summary report.submittedAt')
      .populate('property', 'title')
      .populate('unit', 'name')
      .sort({ 'report.submittedAt': -1 })
      .limit(limit);
  }

  async openInspectionCount(propertyIds: Types.ObjectId[]) {
    return Inspection.countDocuments({
      property: { $in: propertyIds },
      status: { $in: [InspectionStatus.REQUESTED, InspectionStatus.SCHEDULED] },
    });
  }

  async documentCount(propertyIds: Types.ObjectId[]) {
    return PropertyDocument.countDocuments({ property: { $in: propertyIds } });
  }

  /** Statement income lines: one per payout (gross rent for the period). */
  async statementPayouts(match: Match) {
    return Payout.find(match)
      .populate('property', 'title')
      .populate('unit', 'name')
      .sort({ periodStart: 1 });
  }

  /** Statement expenditure lines: costs the landlord pays. */
  async statementExpenses(match: Match) {
    return Expense.find({ ...match, bearer: CostBearer.LANDLORD })
      .populate('property', 'title')
      .populate('unit', 'name')
      .sort({ date: 1 });
  }

  /** Counts of each queue admins work through. */
  async adminQueues() {
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [
      newProperties,
      pendingApplications,
      screeningsInProgress,
      openServiceRequests,
      inspectionsToSchedule,
      inspectionsScheduled,
      tenantsWithoutAccounts,
    ] = await Promise.all([
      Property.countDocuments({ createdAt: { $gte: monthAgo } }),
      Application.countDocuments({ status: 'pending' }),
      Screening.countDocuments({ status: 'in_progress' }),
      ServiceRequest.countDocuments({ status: { $in: ['open', 'assigned', 'in_progress'] } }),
      Inspection.countDocuments({ status: InspectionStatus.REQUESTED }),
      Inspection.countDocuments({ status: InspectionStatus.SCHEDULED }),
      Tenant.countDocuments({ user: { $exists: false } }),
    ]);

    return {
      newProperties,
      pendingApplications,
      screeningsInProgress,
      openServiceRequests,
      inspectionsToSchedule,
      inspectionsScheduled,
      tenantsWithoutAccounts,
    };
  }

  /** Money in (tenant payments) and out (landlords, vendors) for reconciliation. */
  async adminFinances(since: Date) {
    const [paymentsAll, paymentsSince, payouts, vendorPayments, overdue] = await Promise.all([
      groupTotals(Payment, { status: PaymentStatus.SUCCESS }, null, '$amount'),
      groupTotals(
        Payment,
        { status: PaymentStatus.SUCCESS, paidAt: { $gte: since } },
        null,
        '$amount',
      ),
      this.payoutTotals({}),
      groupTotals(VendorPayment, {}, '$status', '$amount'),
      Invoice.aggregate([
        ...overdueInstallmentsPipeline({}),
        { $group: { _id: null, count: { $sum: 1 }, total: { $sum: '$installments.amount' } } },
      ]),
    ]);

    return {
      collected: totalOf(paymentsAll).total,
      collectedThisMonth: totalOf(paymentsSince).total,
      paidToLandlords: payouts.paidOut,
      owedToLandlords: payouts.pendingPayout,
      paidToVendors: totalOf(vendorPayments, 'paid').total,
      owedToVendors: totalOf(vendorPayments, 'pending').total,
      overdueRent: overdue[0]?.total ?? 0,
      overdueInstallments: overdue[0]?.count ?? 0,
    };
  }

  /** Overdue installments with who owes and where, oldest first. */
  async overdueInstallments(limit = 50) {
    return Invoice.aggregate([
      ...overdueInstallmentsPipeline({}),
      { $sort: { 'installments.dueDate': 1 } },
      { $limit: limit },
      { $lookup: { from: 'tenants', localField: 'tenant', foreignField: '_id', as: 'tenant' } },
      {
        $lookup: {
          from: 'properties',
          localField: 'property',
          foreignField: '_id',
          as: 'property',
        },
      },
      { $lookup: { from: 'units', localField: 'unit', foreignField: '_id', as: 'unit' } },
      {
        $project: {
          invoice: '$_id',
          type: 1,
          description: 1,
          amount: '$installments.amount',
          dueDate: '$installments.dueDate',
          sequence: '$installments.sequence',
          tenant: {
            $let: {
              vars: { t: { $first: '$tenant' } },
              in: {
                _id: '$$t._id',
                firstName: '$$t.firstName',
                lastName: '$$t.lastName',
                phone: '$$t.phone',
                email: '$$t.email',
              },
            },
          },
          property: {
            $let: {
              vars: { p: { $first: '$property' } },
              in: { _id: '$$p._id', title: '$$p.title' },
            },
          },
          unit: {
            $let: { vars: { u: { $first: '$unit' } }, in: { _id: '$$u._id', name: '$$u.name' } },
          },
        },
      },
    ]);
  }

  async recentProperties(limit = 5) {
    return Property.find()
      .select('title state lga usage totalUnits createdAt owner')
      .populate('owner', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(limit);
  }
}

export const dashboardRepository = new DashboardRepository();
export default dashboardRepository;
