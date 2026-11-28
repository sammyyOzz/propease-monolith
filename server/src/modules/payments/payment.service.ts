import crypto from 'crypto';
import mongoose from 'mongoose';
import paymentRepository from './payment.repository';
import {
  buildRentSchedule,
  getRentPeriod,
  PaymentFrequency,
  PAYMENT_FREQUENCIES,
} from './payment.schedule';
import { IInvoiceFilters, InstallmentStatus, PaymentStatus } from './payment.types';
import tenantService from '../tenants/tenant.service';
import payoutService from '../payouts/payout.service';
import paystackService, { IPaystackTransaction } from '../../services/paystack.service';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { ownerScope } from '../../utils/owner-scope';
import { config } from '../../config/config';
import ApiError from '../../utils/api-error';
import logger from '../../utils/logger';

const toKobo = (naira: number) => Math.round(naira * 100);
const idOf = (ref: unknown) => ((ref as { _id?: unknown })?._id ?? ref) as mongoose.Types.ObjectId;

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
    const unit = tenancy.unit as unknown as { _id: mongoose.Types.ObjectId; annualRent?: number };

    if (!unit?.annualRent) {
      throw ApiError.badRequest(
        'Rent has not been set for this unit yet. Please contact PropEase.',
      );
    }

    const latest = await paymentRepository.findLatestInvoiceForTenant(
      tenancy._id as mongoose.Types.ObjectId,
    );
    const periodStart = latest ? latest.periodEnd : tenancy.leaseStartDate;

    if (periodStart >= tenancy.leaseEndDate) {
      throw ApiError.badRequest('All rent for this lease has already been invoiced');
    }

    const period = getRentPeriod(periodStart, tenancy.leaseEndDate);
    const interestPercent = config.payments.installmentInterestPercent;
    const schedule = buildRentSchedule({
      annualRent: toKobo(unit.annualRent),
      periodStart: period.periodStart,
      periodMonths: period.periodMonths,
      frequency,
      interestPercent,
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
        interestAmount: schedule.interestAmount,
        totalAmount: schedule.totalAmount,
        installments: schedule.installments,
      });

      await payoutService.createForInvoice(invoice);

      return invoice;
    } catch (error) {
      // Unique (tenant, periodStart): two requests raced for the same period
      if ((error as { code?: number }).code === 11000) {
        throw ApiError.conflict('A payment plan already exists for this rent period');
      }
      throw error;
    }
  }

  async getMyInvoices(user: AuthenticatedUser, tenancyId: string) {
    const tenancy = await tenantService.getMyTenancyById(tenancyId, user.userId);
    return paymentRepository.findInvoicesForTenant(tenancy._id as mongoose.Types.ObjectId);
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

    await paymentRepository.markInstallmentPaid(
      payment.invoice,
      payment.installment,
      payment.amount,
      payment.reference,
      paidAt,
    );
  }
}

export const paymentService = new PaymentService();
export default paymentService;
