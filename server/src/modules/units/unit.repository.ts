import Unit from './unit.model';
import { IUnit, IUnitDocument, IUnitFilters } from './unit.types';
import { FilterQuery, Types } from 'mongoose';

class UnitRepository {
  async create(data: Partial<IUnit>): Promise<IUnitDocument> {
    return await Unit.create(data);
  }

  async findById(id: string): Promise<IUnitDocument | null> {
    return await Unit.findById(id)
      .populate('property', 'title owner')
      .populate('tenant', 'firstName lastName');
  }

  async findByIdAndProperty(id: string, propertyId: string): Promise<IUnitDocument | null> {
    return await Unit.findOne({ _id: id, property: propertyId });
  }

  async findAll(filter: FilterQuery<IUnit> = {}): Promise<IUnitDocument[]> {
    return await Unit.find(filter)
      .populate('property', 'title owner')
      .populate('tenant', 'firstName lastName')
      .sort({ name: 1 })
      .exec();
  }

  async findPublic(filter: FilterQuery<IUnit> = {}): Promise<IUnitDocument[]> {
    return await Unit.find(filter)
      .select('name floor description status media annualRent annualServiceCharge property')
      .sort({ name: 1 })
      .exec();
  }

  async update(id: string, data: Partial<IUnit>): Promise<IUnitDocument | null> {
    return await Unit.findByIdAndUpdate(id, { $set: data }, { new: true })
      .populate('property', 'title owner')
      .populate('tenant', 'firstName lastName');
  }

  async delete(id: string): Promise<IUnitDocument | null> {
    return await Unit.findByIdAndDelete(id);
  }

  async deleteByProperty(propertyId: Types.ObjectId) {
    await Unit.deleteMany({ property: propertyId });
  }

  buildFilter(filters: IUnitFilters): FilterQuery<IUnit> {
    const filter: FilterQuery<IUnit> = {};

    if (filters.propertyId) {
      filter.property = filters.propertyId;
    }

    if (filters.status) {
      filter.status = filters.status;
    }

    return filter;
  }
}

export const unitRepository = new UnitRepository();
export default unitRepository;
