import { FilterQuery, Types } from 'mongoose';
import Inspection from './inspection.model';
import { IInspection, IInspectionDocument, IInspectionFilters } from './inspection.types';

const POPULATE = [
  { path: 'property', select: 'title state lga' },
  { path: 'unit', select: 'name' },
  { path: 'requestedBy', select: 'firstName lastName' },
];

class InspectionRepository {
  async create(data: Partial<IInspection>): Promise<IInspectionDocument> {
    return Inspection.create(data);
  }

  async findById(id: string): Promise<IInspectionDocument | null> {
    return Inspection.findById(id);
  }

  async findByIdPopulated(id: string): Promise<IInspectionDocument | null> {
    const inspection = await this.findById(id);
    return inspection ? inspection.populate(POPULATE) : null;
  }

  async findAll(
    filter: FilterQuery<IInspection> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: IInspectionDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      Inspection.find(filter).populate(POPULATE).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Inspection.countDocuments(filter),
    ]);

    return { data, total };
  }

  async update(id: string, data: Partial<IInspection>) {
    // updateOne + findByIdPopulated: findByIdAndUpdate's return type hits TS2590 here
    await Inspection.updateOne({ _id: id }, { $set: data });
    return this.findByIdPopulated(id);
  }

  buildFilter(filters: IInspectionFilters): FilterQuery<IInspection> {
    const filter: FilterQuery<IInspection> = {};

    if (filters.propertyId) {
      filter.property = new Types.ObjectId(filters.propertyId);
    }

    if (filters.status) {
      filter.status = filters.status;
    }

    return filter;
  }
}

export const inspectionRepository = new InspectionRepository();
export default inspectionRepository;
