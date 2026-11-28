import { FilterQuery, Types } from 'mongoose';
import Payout from './payout.model';
import { IPayout, IPayoutDocument, IPayoutFilters, PayoutStatus } from './payout.types';

class PayoutRepository {
  async create(data: Partial<IPayout>): Promise<IPayoutDocument> {
    return Payout.create(data);
  }

  async findOne(filter: FilterQuery<IPayout>): Promise<IPayoutDocument | null> {
    return Payout.findOne(filter);
  }

  async findAll(
    filter: FilterQuery<IPayout> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: IPayoutDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      Payout.find(filter)
        .populate('landlord', 'firstName lastName email')
        .populate('property', 'title')
        .populate('unit', 'name')
        .populate('tenant', 'firstName lastName')
        .sort({ status: 1, periodStart: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      Payout.countDocuments(filter),
    ]);

    return { data, total };
  }

  async update(id: string, data: Partial<IPayout>): Promise<IPayoutDocument | null> {
    // updateOne + findOne: findByIdAndUpdate's return type hits TS2590 here
    await Payout.updateOne({ _id: id }, { $set: data });
    return this.findOne({ _id: id });
  }

  async findPendingForProperty(propertyId: Types.ObjectId): Promise<IPayoutDocument[]> {
    return Payout.find({ property: propertyId, status: PayoutStatus.PENDING }).sort({
      periodStart: 1,
    });
  }

  buildFilter(filters: IPayoutFilters): FilterQuery<IPayout> {
    const filter: FilterQuery<IPayout> = {};

    if (filters.propertyId) {
      filter.property = new Types.ObjectId(filters.propertyId);
    }

    if (filters.status) {
      filter.status = filters.status;
    }

    return filter;
  }
}

export const payoutRepository = new PayoutRepository();
export default payoutRepository;
