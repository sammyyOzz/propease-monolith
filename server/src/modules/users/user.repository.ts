import User from '../users/user.model';
import { FilterQuery } from 'mongoose';
import { IUser, IUserDocument, UserRoles } from './user.types';

class UserRepository {
  async createUser(userData: Partial<IUser>): Promise<IUserDocument> {
    return await User.create(userData);
  }

  async findByEmail(email: string): Promise<IUserDocument | null> {
    return await User.findOne({ email });
  }

  async findById(userId: string): Promise<IUserDocument | null> {
    return await User.findById(userId);
  }

  async deleteUser(userId: string): Promise<IUserDocument | null> {
    return await User.findByIdAndDelete(userId);
  }

  async getAllUsers(): Promise<IUserDocument[]> {
    return await User.find();
  }

  async findAll(
    filter: FilterQuery<IUser>,
    skip: number,
    limit: number,
  ): Promise<{ data: IUserDocument[]; total: number }> {
    const [data, total] = await Promise.all([
      User.find(filter).select('-password -__v').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    return { data, total };
  }

  async updateRole(userId: string, role: UserRoles): Promise<IUserDocument | null> {
    await User.updateOne({ _id: userId }, { $set: { role } });
    return this.findById(userId);
  }
}

export const userRepository = new UserRepository();
export default userRepository;
