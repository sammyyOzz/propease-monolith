import Property from './property.model';
import { IProperty, IPropertyDocument, IPropertyFilters } from './property.types';
import { FilterQuery } from 'mongoose';

class PropertyRepository {
  async create(data: Partial<IProperty>): Promise<IPropertyDocument> {
    return await Property.create(data);
  }

  async findById(id: string): Promise<IPropertyDocument | null> {
    return await Property.findById(id).populate('owner', 'name email');
  }

  async findByIdAndOwner(id: string, ownerId: string): Promise<IPropertyDocument | null> {
    return await Property.findOne({ _id: id, owner: ownerId });
  }

  async findAll(
    filter: FilterQuery<IProperty> = {},
    skip: number = 0,
    limit: number = 10,
  ): Promise<{ data: IPropertyDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      Property.find(filter)
        .populate('owner', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      Property.countDocuments(filter),
    ]);

    return { data, total };
  }

  async update(
    id: string,
    ownerId: string,
    data: Partial<IProperty>,
  ): Promise<IPropertyDocument | null> {
    return await Property.findOneAndUpdate(
      { _id: id, owner: ownerId },
      { $set: data },
      { new: true },
    ).populate('owner', 'name email');
  }

  async delete(id: string, ownerId: string): Promise<IPropertyDocument | null> {
    return await Property.findOneAndDelete({ _id: id, owner: ownerId });
  }

  buildFilter(filters: IPropertyFilters): FilterQuery<IProperty> {
    const filter: FilterQuery<IProperty> = {};

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      filter.price = {};
      if (filters.minPrice !== undefined) {
        filter.price.$gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        filter.price.$lte = filters.maxPrice;
      }
    }

    if (filters.propertyType) {
      filter.propertyType = filters.propertyType;
    }

    if (filters.category) {
      filter.category = filters.category;
    }

    if (filters.state) {
      filter.state = { $regex: filters.state, $options: 'i' };
    }

    if (filters.lga) {
      filter.lga = { $regex: filters.lga, $options: 'i' };
    }

    if (filters.isAvailable !== undefined) {
      filter.isAvailable = filters.isAvailable;
    }

    return filter;
  }
}

export const propertyRepository = new PropertyRepository();
export default propertyRepository;
