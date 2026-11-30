import { FilterQuery, Types } from 'mongoose';
import Application from './application.model';
import {
  ApplicationStatus,
  IApplication,
  IApplicationDocument,
  IApplicationFilters,
} from './application.types';

class ApplicationRepository {
  async create(data: Partial<IApplication>): Promise<IApplicationDocument> {
    return Application.create(data);
  }

  async findById(id: string): Promise<IApplicationDocument | null> {
    return Application.findById(id);
  }

  async findOne(filter: FilterQuery<IApplication>): Promise<IApplicationDocument | null> {
    return Application.findOne(filter);
  }

  async findAll(
    filter: FilterQuery<IApplication> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: IApplicationDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      Application.find(filter)
        .populate('applicant', 'firstName lastName email')
        .populate('property', 'title state lga')
        .populate('unit', 'name status')
        .populate('screening', 'status')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      Application.countDocuments(filter),
    ]);

    return { data, total };
  }

  async update(id: string, data: Partial<IApplication>): Promise<IApplicationDocument | null> {
    // updateOne + findById instead of findByIdAndUpdate: the latter's return type
    // hits TS2590 ("union type too complex") on the nested tenant profile
    await Application.updateOne({ _id: id }, { $set: data });
    return this.findById(id);
  }

  /** Reject every other pending application for a unit (e.g. once it's been let). */
  async rejectOtherPending(unitId: Types.ObjectId, exceptId: string, reviewNote: string) {
    await Application.updateMany(
      { unit: unitId, status: ApplicationStatus.PENDING, _id: { $ne: exceptId } },
      { $set: { status: ApplicationStatus.REJECTED, reviewNote, reviewedAt: new Date() } },
    );
  }

  async rejectPendingForProperty(propertyId: Types.ObjectId, reviewNote: string) {
    await Application.updateMany(
      { property: propertyId, status: ApplicationStatus.PENDING },
      { $set: { status: ApplicationStatus.REJECTED, reviewNote, reviewedAt: new Date() } },
    );
  }

  buildFilter(filters: IApplicationFilters): FilterQuery<IApplication> {
    const filter: FilterQuery<IApplication> = {};

    if (filters.propertyId) {
      filter.property = new Types.ObjectId(filters.propertyId);
    }

    if (filters.status) {
      filter.status = filters.status;
    }

    return filter;
  }
}

export const applicationRepository = new ApplicationRepository();
export default applicationRepository;
