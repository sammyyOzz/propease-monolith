import { FilterQuery, Types } from 'mongoose';
import Screening from './screening.model';
import { IScreening, IScreeningDocument, IScreeningFilters } from './screening.types';

const POPULATE = [
  { path: 'property', select: 'title' },
  { path: 'application', select: 'unit status' },
];

class ScreeningRepository {
  async create(data: Partial<IScreening>): Promise<IScreeningDocument> {
    return Screening.create(data);
  }

  async findOne(filter: FilterQuery<IScreening>): Promise<IScreeningDocument | null> {
    return Screening.findOne(filter);
  }

  async findByIdPopulated(id: string): Promise<IScreeningDocument | null> {
    const screening = await this.findOne({ _id: id });
    return screening ? screening.populate(POPULATE) : null;
  }

  async findAll(
    filter: FilterQuery<IScreening> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: IScreeningDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      Screening.find(filter).populate(POPULATE).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Screening.countDocuments(filter),
    ]);

    return { data, total };
  }

  buildFilter(filters: IScreeningFilters): FilterQuery<IScreening> {
    const filter: FilterQuery<IScreening> = {};

    if (filters.propertyId) {
      filter.property = new Types.ObjectId(filters.propertyId);
    }

    if (filters.status) {
      filter.status = filters.status;
    }

    return filter;
  }
}

export const screeningRepository = new ScreeningRepository();
export default screeningRepository;
