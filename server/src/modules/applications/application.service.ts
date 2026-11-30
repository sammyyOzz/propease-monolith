import mongoose, { FilterQuery } from 'mongoose';
import applicationRepository from './application.repository';
import {
  ApplicationStatus,
  IApplication,
  IApplicationFilters,
  IApproveApplicationData,
  IApplicationDocument,
} from './application.types';
import { ITenantProfile } from '../tenants/tenant.types';
import propertyRepository from '../properties/property.repository';
import unitRepository from '../units/unit.repository';
import tenantService from '../tenants/tenant.service';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { UserRoles } from '../users/user.types';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { ownerScope } from '../../utils/owner-scope';
import ApiError from '../../utils/api-error';
import userRepository from '../users/user.repository';
import { notifications } from '../../services/email/notifications';

interface IApplyData {
  unit: string;
  profile: ITenantProfile;
  desiredMoveInDate?: Date;
  message?: string;
}

class ApplicationService {
  async apply(user: AuthenticatedUser, data: IApplyData) {
    const unit = await unitRepository.findById(data.unit);

    if (!unit || unit.status !== 'vacant') {
      throw ApiError.badRequest('This unit is not available');
    }

    const propertyId = String((unit.property as any)._id || unit.property);
    const property = await propertyRepository.findById(propertyId);

    if (!property || !property.isAvailable) {
      throw ApiError.badRequest('This property is not available');
    }

    if (String((property.owner as any)._id || property.owner) === user.userId) {
      throw ApiError.badRequest('You cannot apply to rent your own property');
    }

    const applicantId = new mongoose.Types.ObjectId(user.userId);

    const existing = await applicationRepository.findOne({
      applicant: applicantId,
      unit: unit._id,
      status: ApplicationStatus.PENDING,
    });

    if (existing) {
      throw ApiError.conflict('You already have a pending application for this unit');
    }

    return applicationRepository.create({
      applicant: applicantId,
      property: property._id as mongoose.Types.ObjectId,
      unit: unit._id as mongoose.Types.ObjectId,
      // The account email is the contact email for the tenancy
      profile: { ...data.profile, email: user.email },
      desiredMoveInDate: data.desiredMoveInDate,
      message: data.message,
    });
  }

  async getMyApplications(user: AuthenticatedUser, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const { data, total } = await applicationRepository.findAll(
      { applicant: new mongoose.Types.ObjectId(user.userId) },
      skip,
      limit,
    );

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  /** Admins see every application; landlords see those on their own properties. */
  async getApplications(
    user: AuthenticatedUser,
    filters: IApplicationFilters,
    params: IPaginationParams,
  ) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const filter: FilterQuery<IApplication> = applicationRepository.buildFilter(filters);

    if (user.role !== UserRoles.ADMIN) {
      const ownedPropertyIds = await propertyRepository.findIds(ownerScope(user));
      filter.$and = [{ property: { $in: ownedPropertyIds } }];
    }

    const { data, total } = await applicationRepository.findAll(filter, skip, limit);

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  async withdraw(id: string, user: AuthenticatedUser) {
    const application = await applicationRepository.findOne({
      _id: id,
      applicant: new mongoose.Types.ObjectId(user.userId),
    });

    if (!application) {
      throw ApiError.notFound('Application not found');
    }

    this.assertPending(application.status);

    return applicationRepository.update(id, { status: ApplicationStatus.WITHDRAWN });
  }

  async approve(id: string, admin: AuthenticatedUser, data: IApproveApplicationData) {
    const application = await applicationRepository.findById(id);

    if (!application) {
      throw ApiError.notFound('Application not found');
    }

    this.assertPending(application.status);

    // createTenant re-checks that the unit is still vacant and marks it occupied
    const tenant = await tenantService.createTenant(admin, {
      ...application.toObject().profile,
      property: application.property,
      unit: application.unit,
      leaseStartDate: data.leaseStartDate,
      leaseEndDate: data.leaseEndDate,
      moveInDate: data.moveInDate,
      user: application.applicant,
    });

    const approved = await applicationRepository.update(id, {
      status: ApplicationStatus.APPROVED,
      reviewedBy: new mongoose.Types.ObjectId(admin.userId),
      reviewedAt: new Date(),
      reviewNote: data.reviewNote,
      tenant: tenant._id as mongoose.Types.ObjectId,
    });

    await applicationRepository.rejectOtherPending(
      application.unit,
      id,
      'This unit has been let to another applicant',
    );

    await this.notifyDecision(application, true, data.reviewNote);

    return approved;
  }

  async reject(id: string, admin: AuthenticatedUser, reviewNote?: string) {
    const application = await applicationRepository.findById(id);

    if (!application) {
      throw ApiError.notFound('Application not found');
    }

    this.assertPending(application.status);

    const rejected = await applicationRepository.update(id, {
      status: ApplicationStatus.REJECTED,
      reviewedBy: new mongoose.Types.ObjectId(admin.userId),
      reviewedAt: new Date(),
      reviewNote,
    });

    await this.notifyDecision(application, false, reviewNote);

    return rejected;
  }

  private async notifyDecision(
    application: IApplicationDocument,
    approved: boolean,
    note?: string,
  ) {
    const [applicant, property] = await Promise.all([
      userRepository.findById(String(application.applicant)),
      propertyRepository.findById(String(application.property)),
    ]);
    if (!applicant) return;

    notifications.applicationDecision({
      to: applicant.email,
      name: applicant.firstName,
      approved,
      propertyTitle: property?.title ?? 'the property',
      note,
    });
  }

  private assertPending(status: ApplicationStatus) {
    if (status !== ApplicationStatus.PENDING) {
      throw ApiError.badRequest(`This application has already been ${status}`);
    }
  }
}

export const applicationService = new ApplicationService();
export default applicationService;
