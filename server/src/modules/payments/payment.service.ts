import crypto from 'crypto';
import mongoose from 'mongoose';
import paymentRepository from './payment.repository';
import {
  buildRentSchedule,
  getRentPeriod,
  PaymentFrequency,
  PAYMENT_FREQUENCIES,
} from './payment.schedule';
import {
  IInvoiceDocument,
  IInvoiceFilters,
  InstallmentStatus,
  InvoiceType,
  PaymentStatus,
} from './payment.types';
import tenantService from '../tenants/tenant.service';
import payoutService from '../payouts/payout.service';
import expenseService from '../expenses/expense.service';
import paystackService, { IPaystackTransaction } from '../../services/paystack.service';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { ownerScope } from '../../utils/owner-scope';
import { config } from '../../config/config';
import ApiError from '../../utils/api-error';
import logger from '../../utils/logger';
import { idOf } from '../../utils/id-of';
import { effectiveAnnualRent } from '../units/unit.types';
import userRepository from '../users/user.repository';
import { notifications } from '../../services/email/notifications';
import cacheService from '../../services/cache.service';

/** What a payment was for, e.g. "Rent installment 2 of 4" or a charge's description. */
const describePayment = (invoice: IInvoiceDocument, installmentId: unknown) => {
  if (invoice.type === InvoiceType.CHARGE) return invoice.description ?? 'One-off charge';
  const installment = invoice.installments.find((i) => String(i._id) === String(installmentId));
  return `Rent installment ${installment?.sequence ?? ''} of ${invoice.installments.length}`;
};

const toKobo = (naira: number) => Math.round(naira * 100);

class PaymentService {
  getPlans() {
    return {
      frequencies: PAYMENT_FREQUENCIES,
      installmentInterestPercent: config.payments.installmentInterestPercent,
    };
  }

  /** Price the tenancy's next uninvoiced rent period under a plan, without saving anything. */
  async getQuote(user: AuthenticatedUser, tenancyId: string, frequency: PaymentFrequency) {
    const tenancy = await tenantService.getMyTenancyById(tenancyId, user.userId);
    const unit = tenancy.unit as unknown as {
      _id: mongoose.Types.ObjectId;
      annualRent?: number | null;
      annualServiceCharge?: number;
    };
    const annualRent = effectiveAnnualRent(unit, tenancy.property as unknown as { price?: number });

    if (!annualRent) {
      throw ApiError.badRequest(
        'Rent has not been set for this unit yet. Please contact PropEase.',
      );
    }

    const latest = await paymentRepository.findLatestInvoiceForTenant(
      tenancy._id as mongoose.Types.ObjectId,
    );
    const periodStart = latest?.periodEnd ?? tenancy.leaseStartDate;

    if (periodStart >= tenancy.leaseEndDate) {
      throw ApiError.badRequest('All rent for this lease has already been invoiced');
    }

    const period = getRentPeriod(periodStart, tenancy.leaseEndDate);
    const interestPercent = config.payments.installmentInterestPercent;
    const schedule = buildRentSchedule({
      annualRent: toKobo(annualRent),
      periodStart: period.periodStart,
      periodMonths: period.periodMonths,
      frequency,
      interestPercent,
      annualServiceCharge: toKobo(unit.annualServiceCharge ?? 0),
    });

    return { tenancy, period, frequency, interestPercent, schedule };
  }

  async createInvoice(user: AuthenticatedUser, tenancyId: string, frequency: PaymentFrequency) {
    const { tenancy, period, interestPercent, schedule } = await this.getQuote(
      user,
      tenancyId,
      frequency,
    );

    try {
      const invoice = await paymentRepository.createInvoice({
        type: InvoiceType.RENT,
        tenant: tenancy._id as mongoose.Types.ObjectId,
        property: idOf(tenancy.property),
        unit: idOf(tenancy.unit),
        landlord: tenancy.owner,
        payer: new mongoose.Types.ObjectId(user.userId),
        periodStart: period.periodStart,
        periodEnd: period.periodEnd,
        frequency,
        interestPercent: schedule.interestAmount > 0 ? interestPercent : 0,
        rentAmount: schedule.rentAmount,
        serviceChargeAmount: schedule.serviceChargeAmount,
        interestAmount: schedule.interestAmount,
        totalAmount: schedule.totalAmount,
        installments: schedule.installments,
      });

      await payoutService.createForInvoice(invoice);
      // Apply any landlord-paid costs that were waiting for a payout
      await expenseService.settleLandlordDeductions(invoice.property);

      return invoice;
    } catch (error) {
      // Unique (tenant, periodStart): two requests raced for the same period
      if ((error as { code?: number }).code === 11000) {
        throw ApiError.conflict('A payment plan already exists for this rent period');
      }
      throw error;
    }
  }

  /**
   * Bill a tenant a one-off amount (e.g. a repair they're responsible for).
   * It's a single installment, due now, paid through the normal checkout.
   */
  async createCharge({
    tenancyId,
    amount,
    description,
    serviceRequest,
  }: {
    tenancyId: mongoose.Types.ObjectId;
    /** kobo */
    amount: number;
    description: string;
    serviceRequest?: mongoose.Types.ObjectId;
  }) {
    const tenancy = await tenantService.findById(tenancyId);

    if (!tenancy) {
      throw ApiError.notFound('Tenant not found');
    }

    if (!tenancy.user) {
      throw ApiError.badRequest(
        'This tenant has no PropEase account to bill. Create one from the Tenants page first.',
      );
    }

    return paymentRepository.createInvoice({
      type: InvoiceType.CHARGE,
      tenant: tenancy._id as mongoose.Types.ObjectId,
      property: tenancy.property,
      unit: tenancy.unit,
      landlord: tenancy.owner,
      payer: tenancy.user,
      description,
      serviceRequest,
      totalAmount: amount,
      installments: [{ sequence: 1, amount, dueDate: new Date() }],
    });
  }

  async getMyInvoices(user: AuthenticatedUser, tenancyId: string) {
    const tenancy = await tenantService.getMyTenancyById(tenancyId, user.userId);
    return paymentRepository.findInvoicesForTenant(tenancy._id as mongoose.Types.ObjectId);
  }

  /** Receipts: successful payments for one of the user's tenancies, newest first. */
  async getPaymentHistory(user: AuthenticatedUser, tenancyId: string) {
    const invoices = await this.getMyInvoices(user, tenancyId);
    const payments = await paymentRepository.findSuccessfulPayments(
      invoices.map((invoice) => invoice._id as mongoose.Types.ObjectId),
    );
    const invoiceById = new Map(invoices.map((invoice) => [String(invoice._id), invoice]));

    return payments.map((payment) => {
      const invoice = invoiceById.get(String(payment.invoice))!;
      return {
        reference: payment.reference,
        amount: payment.amount,
        paidAt: payment.paidAt,
        channel: payment.channel,
        invoiceType: invoice.type,
        description: describePayment(invoice, payment.installment),
      };
    });
  }

  /** Admins see all invoices; landlords see those for their properties. */
  async getInvoices(user: AuthenticatedUser, filters: IInvoiceFilters, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const filter = {
      ...paymentRepository.buildInvoiceFilter(filters),
      ...ownerScope(user, 'landlord'),
    };
    const { data, total } = await paymentRepository.findAllInvoices(filter, skip, limit);

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  /** Start a Paystack checkout for the next unpaid installment. */
  async payInstallment(user: AuthenticatedUser, invoiceId: string, installmentId: string) {
    const invoice = await paymentRepository.findInvoice({
      _id: invoiceId,
      payer: new mongoose.Types.ObjectId(user.userId),
    });

    if (!invoice) {
      throw ApiError.notFound('Invoice not found');
    }

    const nextDue = invoice.installments
      .filter((i) => i.status === InstallmentStatus.PENDING)
      .sort((a, b) => a.sequence - b.sequence)[0];

    if (!nextDue) {
      throw ApiError.badRequest('This invoice is already fully paid');
    }

    if (String(nextDue._id) !== installmentId) {
      throw ApiError.badRequest(`Please pay installment ${nextDue.sequence} first`);
    }

    const reference = `PE-${String(invoice._id).slice(-8)}-${nextDue.sequence}-${crypto
      .randomBytes(4)
      .toString('hex')}`;

    await paymentRepository.createPayment({
      reference,
      invoice: invoice._id as mongoose.Types.ObjectId,
      installment: nextDue._id,
      payer: new mongoose.Types.ObjectId(user.userId),
      amount: nextDue.amount,
    });

    try {
      const checkout = await paystackService.initializeTransaction({
        email: user.email,
        amount: nextDue.amount,
        reference,
        metadata: { invoiceId: String(invoice._id), installmentId: String(nextDue._id) },
      });

      return { authorizationUrl: checkout.authorization_url, reference };
    } catch (error) {
      await paymentRepository.markPaymentFailed(reference);
      throw error;
    }
  }

  /** Called when the payer returns from checkout. The webhook may have already applied it. */
  async verifyPayment(user: AuthenticatedUser, reference: string) {
    const payment = await paymentRepository.findPayment({
      reference,
      payer: new mongoose.Types.ObjectId(user.userId),
    });

    if (!payment) {
      throw ApiError.notFound('Payment not found');
    }

    if (payment.status !== PaymentStatus.SUCCESS) {
      await this.applyTransaction(await paystackService.verifyTransaction(reference));
    }

    const [updatedPayment, invoice] = await Promise.all([
      paymentRepository.findPayment({ reference }),
      paymentRepository.findInvoice({ _id: payment.invoice }),
    ]);

    return { payment: updatedPayment, invoice };
  }

  async handleWebhook(
    rawBody: Buffer | undefined,
    signature: string | undefined,
    event: { event: string; data: IPaystackTransaction },
  ) {
    if (!paystackService.isValidWebhookSignature(rawBody, signature)) {
      throw ApiError.unauthorized('Invalid signature');
    }

    if (event.event === 'charge.success') {
      await this.applyTransaction(event.data);
    }
  }

  /**
   * Apply a Paystack transaction to our records. Safe to call more than once
   * for the same reference (webhook + verify both call it).
   */
  private async applyTransaction(transaction: IPaystackTransaction) {
    const payment = await paymentRepository.findPayment({ reference: transaction.reference });

    if (!payment) {
      logger.warn(`Paystack transaction for unknown reference ${transaction.reference}`);
      return;
    }

    if (transaction.status !== 'success') {
      if (['failed', 'abandoned', 'reversed'].includes(transaction.status)) {
        await paymentRepository.markPaymentFailed(transaction.reference);
      }
      return;
    }

    if (transaction.amount !== payment.amount || transaction.currency !== 'NGN') {
      logger.error(`Paystack amount/currency mismatch for ${transaction.reference}`, {
        expected: payment.amount,
        received: transaction.amount,
        currency: transaction.currency,
      });
      return;
    }

    const paidAt = transaction.paid_at ? new Date(transaction.paid_at) : new Date();
    const claimed = await paymentRepository.markPaymentSuccess(transaction.reference, {
      channel: transaction.channel,
      paidAt,
    });

    // Another call already applied this payment
    if (!claimed) return;

    const invoice = await paymentRepository.markInstallmentPaid(
      payment.invoice,
      payment.installment,
      payment.amount,
      payment.reference,
      paidAt,
    );

    // The verify route is a GET, so the cache middleware won't clear the cache for it
    await cacheService.invalidateAll();

    const payer = await userRepository.findById(String(payment.payer));
    if (invoice && payer) {
      notifications.paymentReceived({
        to: payer.email,
        name: payer.firstName,
        amount: payment.amount,
        description: describePayment(invoice, payment.installment),
        reference: payment.reference,
        tenancyId: String(invoice.tenant),
      });
    }
  }
}

export const paymentService = new PaymentService();
export default paymentService;
