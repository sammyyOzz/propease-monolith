import { FilterQuery, Types } from 'mongoose';
import ServiceRequest from './service-request.model';
import {
  IServiceRequest,
  IServiceRequestDocument,
  IServiceRequestFilters,
} from './service-request.types';

const POPULATE = [
  { path: 'property', select: 'title' },
  { path: 'unit', select: 'name' },
  { path: 'vendor', select: 'name phone' },
  { path: 'raisedBy', select: 'firstName lastName' },
];

class ServiceRequestRepository {
  async create(data: Partial<IServiceRequest>): Promise<IServiceRequestDocument> {
    return ServiceRequest.create(data);
  }

  async findById(id: string): Promise<IServiceRequestDocument | null> {
    return ServiceRequest.findById(id);
  }

  async findByIdPopulated(id: string): Promise<IServiceRequestDocument | null> {
    const request = await this.findById(id);
    return request ? request.populate(POPULATE) : null;
  }

  async findAll(
    filter: FilterQuery<IServiceRequest> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: IServiceRequestDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      ServiceRequest.find(filter)
        .populate(POPULATE)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ServiceRequest.countDocuments(filter),
    ]);

    return { data, total };
  }

  async update(id: string, data: Partial<IServiceRequest>) {
    // updateOne + findByIdPopulated: findByIdAndUpdate's return type hits TS2590 here
    await ServiceRequest.updateOne({ _id: id }, { $set: data });
    return this.findByIdPopulated(id);
  }

  buildFilter(filters: IServiceRequestFilters): FilterQuery<IServiceRequest> {
    const filter: FilterQuery<IServiceRequest> = {};

    if (filters.propertyId) {
      filter.property = new Types.ObjectId(filters.propertyId);
    }

    if (filters.status) {
      filter.status = filters.status;
    }

    if (filters.kind) {
      filter.kind = filters.kind;
    }

    return filter;
  }
}

export const serviceRequestRepository = new ServiceRequestRepository();
export default serviceRequestRepository;
