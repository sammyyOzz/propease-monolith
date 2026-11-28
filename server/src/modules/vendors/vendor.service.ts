import { Types } from 'mongoose';
import vendorRepository from './vendor.repository';
import { IVendor, IVendorFilters, IVendorPayment, VendorPaymentStatus } from './vendor.types';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { IMarkPaidInput, markPaidFields } from '../../utils/mark-paid';
import ApiError from '../../utils/api-error';

class VendorService {
  async createVendor(data: Partial<IVendor>) {
    return vendorRepository.create(data);
  }

  async getVendors(filters: IVendorFilters) {
    return vendorRepository.findAll(vendorRepository.buildFilter(filters));
  }

  async getVendorById(id: string) {
    const vendor = await vendorRepository.findById(id);

    if (!vendor) {
      throw ApiError.notFound('Vendor not found');
    }

    return vendor;
  }

  async updateVendor(id: string, data: Partial<IVendor>) {
    await this.getVendorById(id);
    return vendorRepository.update(id, data);
  }

  /** A completed job's cost becomes a pending payment to the vendor. */
  async createPaymentForJob(data: {
    vendor: Types.ObjectId;
    serviceRequest: Types.ObjectId;
    expense: Types.ObjectId;
    property: Types.ObjectId;
    amount: number;
  }) {
    return vendorRepository.createPayment(data);
  }

  async getPayments(status: VendorPaymentStatus | undefined, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const { data, total } = await vendorRepository.findAllPayments(
      status ? { status } : {},
      skip,
      limit,
    );

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  async markPaymentPaid(id: string, admin: AuthenticatedUser, input: IMarkPaidInput) {
    const payment = await vendorRepository.findPayment({ _id: id });

    if (!payment) {
      throw ApiError.notFound('Vendor payment not found');
    }

    if (payment.status === VendorPaymentStatus.PAID) {
      throw ApiError.badRequest('This vendor payment has already been marked as paid');
    }

    return vendorRepository.updatePayment(
      id,
      markPaidFields(admin, input) as Partial<IVendorPayment>,
    );
  }
}

export const vendorService = new VendorService();
export default vendorService;
