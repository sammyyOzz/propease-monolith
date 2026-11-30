import mongoose from 'mongoose';
import payoutRepository from './payout.repository';
import { getNetAmount, IPayout, IPayoutFilters, PayoutStatus } from './payout.types';
import userRepository from '../users/user.repository';
import { notifications } from '../../services/email/notifications';
import { IInvoiceDocument } from '../payments/payment.types';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { ownerScope } from '../../utils/owner-scope';
import ApiError from '../../utils/api-error';
import { IMarkPaidInput, markPaidFields } from '../../utils/mark-paid';

class PayoutService {
  /** The landlord is owed the period's rent (without interest) as soon as it's invoiced. */
  async createForInvoice(invoice: IInvoiceDocument) {
    return payoutRepository.create({
      invoice: invoice._id as mongoose.Types.ObjectId,
      landlord: invoice.landlord,
      property: invoice.property,
      unit: invoice.unit,
      tenant: invoice.tenant,
      amount: invoice.rentAmount,
      periodStart: invoice.periodStart,
      periodEnd: invoice.periodEnd,
    });
  }

  /** Admins see all payouts; landlords see their own. */
  async getPayouts(user: AuthenticatedUser, filters: IPayoutFilters, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const filter = { ...payoutRepository.buildFilter(filters), ...ownerScope(user, 'landlord') };
    const { data, total } = await payoutRepository.findAll(filter, skip, limit);

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  async markPaid(id: string, admin: AuthenticatedUser, input: IMarkPaidInput) {
    const payout = await payoutRepository.findOne({ _id: id });

    if (!payout) {
      throw ApiError.notFound('Payout not found');
    }

    if (payout.status === PayoutStatus.PAID) {
      throw ApiError.badRequest('This payout has already been marked as paid');
    }

    const updated = await payoutRepository.update(
      id,
      markPaidFields(admin, input) as Partial<IPayout>,
    );

    const landlord = await userRepository.findById(String(payout.landlord));
    if (landlord) {
      notifications.payoutSent({
        to: landlord.email,
        name: landlord.firstName,
        amount: getNetAmount(payout),
        reference: input.reference,
      });
    }

    return updated;
  }
}

export const payoutService = new PayoutService();
export default payoutService;
