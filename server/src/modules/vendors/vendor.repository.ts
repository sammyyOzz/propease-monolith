import { FilterQuery } from 'mongoose';
import { Vendor, VendorPayment } from './vendor.model';
import {
  IVendor,
  IVendorDocument,
  IVendorFilters,
  IVendorPayment,
  IVendorPaymentDocument,
} from './vendor.types';

class VendorRepository {
  async create(data: Partial<IVendor>): Promise<IVendorDocument> {
    return Vendor.create(data);
  }

  async findById(id: string): Promise<IVendorDocument | null> {
    return Vendor.findById(id);
  }

  async findAll(filter: FilterQuery<IVendor> = {}): Promise<IVendorDocument[]> {
    return Vendor.find(filter).sort({ name: 1 });
  }

  async update(id: string, data: Partial<IVendor>): Promise<IVendorDocument | null> {
    // updateOne + findById: findByIdAndUpdate's return type hits TS2590 here
    await Vendor.updateOne({ _id: id }, { $set: data }, { runValidators: true });
    return this.findById(id);
  }

  buildFilter(filters: IVendorFilters): FilterQuery<IVendor> {
    const filter: FilterQuery<IVendor> = {};

    if (filters.service) {
      filter.services = filters.service;
    }

    if (filters.isActive !== undefined) {
      filter.isActive = filters.isActive;
    }

    return filter;
  }

  async createPayment(data: Partial<IVendorPayment>): Promise<IVendorPaymentDocument> {
    return VendorPayment.create(data);
  }

  async findPayment(filter: FilterQuery<IVendorPayment>): Promise<IVendorPaymentDocument | null> {
    return VendorPayment.findOne(filter);
  }

  async findAllPayments(
    filter: FilterQuery<IVendorPayment> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: IVendorPaymentDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      VendorPayment.find(filter)
        .populate('vendor', 'name phone bankName accountName accountNumber')
        .populate('serviceRequest', 'title category')
        .populate('property', 'title')
        .sort({ status: 1, createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      VendorPayment.countDocuments(filter),
    ]);

    return { data, total };
  }

  async updatePayment(
    id: string,
    data: Partial<IVendorPayment>,
  ): Promise<IVendorPaymentDocument | null> {
    await VendorPayment.updateOne({ _id: id }, { $set: data });
    return this.findPayment({ _id: id });
  }
}

export const vendorRepository = new VendorRepository();
export default vendorRepository;
