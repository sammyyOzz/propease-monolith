import { FilterQuery, Types } from 'mongoose';
import Invoice from './invoice.model';
import Payment from './payment.model';
import {
  IInstallment,
  IInvoice,
  IInvoiceDocument,
  IInvoiceFilters,
  InstallmentStatus,
  InvoiceStatus,
  InvoiceType,
  IPayment,
  IPaymentDocument,
  PaymentStatus,
} from './payment.types';

class PaymentRepository {
  async createInvoice(
    data: Partial<Omit<IInvoice, 'installments'>> & { installments: Partial<IInstallment>[] },
  ): Promise<IInvoiceDocument> {
    return Invoice.create(data);
  }

  async findInvoice(filter: FilterQuery<IInvoice>): Promise<IInvoiceDocument | null> {
    return Invoice.findOne(filter);
  }

  async findLatestInvoiceForTenant(tenantId: Types.ObjectId): Promise<IInvoiceDocument | null> {
    return Invoice.findOne({ tenant: tenantId, type: InvoiceType.RENT }).sort({ periodStart: -1 });
  }

  async findInvoicesForTenant(tenantId: Types.ObjectId): Promise<IInvoiceDocument[]> {
    return Invoice.find({ tenant: tenantId }).sort({ createdAt: -1 });
  }

  async findAllInvoices(
    filter: FilterQuery<IInvoice> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: IInvoiceDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      Invoice.find(filter)
        .populate('property', 'title')
        .populate('unit', 'name')
        .populate('tenant', 'firstName lastName')
        .sort({ periodStart: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      Invoice.countDocuments(filter),
    ]);

    return { data, total };
  }

  /**
   * Mark an installment paid and add to the invoice total, only if it's still
   * pending. Returns null if it was already paid (so callers stay idempotent).
   */
  async markInstallmentPaid(
    invoiceId: Types.ObjectId,
    installmentId: Types.ObjectId,
    amount: number,
    reference: string,
    paidAt: Date,
  ): Promise<IInvoiceDocument | null> {
    const invoice = await Invoice.findOneAndUpdate(
      {
        _id: invoiceId,
        installments: { $elemMatch: { _id: installmentId, status: InstallmentStatus.PENDING } },
      },
      {
        $set: {
          'installments.$.status': InstallmentStatus.PAID,
          'installments.$.paidAt': paidAt,
          'installments.$.reference': reference,
        },
        $inc: { amountPaid: amount },
      },
      { new: true },
    );

    if (!invoice) return null;

    invoice.status =
      invoice.amountPaid >= invoice.totalAmount ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID;
    return invoice.save();
  }

  async createPayment(data: Partial<IPayment>): Promise<IPaymentDocument> {
    return Payment.create(data);
  }

  async findSuccessfulPayments(invoiceIds: Types.ObjectId[]): Promise<IPaymentDocument[]> {
    return Payment.find({ invoice: { $in: invoiceIds }, status: PaymentStatus.SUCCESS }).sort({
      paidAt: -1,
    });
  }

  async findPayment(filter: FilterQuery<IPayment>): Promise<IPaymentDocument | null> {
    return Payment.findOne(filter);
  }

  /** Atomically claim a payment as successful. Returns null if it already was. */
  async markPaymentSuccess(
    reference: string,
    data: { channel?: string; paidAt: Date },
  ): Promise<IPaymentDocument | null> {
    // updateOne (not findOneAndUpdate, whose return type hits TS2590 here); the
    // status filter makes the claim atomic and modifiedCount tells us if we won it
    const result = await Payment.updateOne(
      { reference, status: { $ne: PaymentStatus.SUCCESS } },
      { $set: { status: PaymentStatus.SUCCESS, ...data } },
    );

    return result.modifiedCount === 1 ? this.findPayment({ reference }) : null;
  }

  async markPaymentFailed(reference: string) {
    await Payment.updateOne(
      { reference, status: PaymentStatus.INITIALIZED },
      { $set: { status: PaymentStatus.FAILED } },
    );
  }

  buildInvoiceFilter(filters: IInvoiceFilters): FilterQuery<IInvoice> {
    const filter: FilterQuery<IInvoice> = {};

    if (filters.propertyId) {
      filter.property = new Types.ObjectId(filters.propertyId);
    }

    if (filters.status) {
      filter.status = filters.status;
    }

    if (filters.type) {
      filter.type = filters.type;
    }

    return filter;
  }
}

export const paymentRepository = new PaymentRepository();
export default paymentRepository;
