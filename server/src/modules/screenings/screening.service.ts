import { Types } from 'mongoose';
import screeningRepository from './screening.repository';
import {
  IRunIdentityCheckData,
  IScreeningDocument,
  IScreeningFilters,
  IUpdateScreeningData,
  MANUAL_CHECKS,
  ScreeningStatus,
} from './screening.types';
import applicationRepository from '../applications/application.repository';
import propertyRepository from '../properties/property.repository';
import tenantService from '../tenants/tenant.service';
import { UserRoles } from '../users/user.types';
import { getIdentityProvider } from '../../services/identity';
import cloudinaryService from '../../services/cloudinary.service';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { ownerScope } from '../../utils/owner-scope';
import { findRemovedMedia } from '../../utils/media.schema';
import { idOf } from '../../utils/id-of';
import ApiError from '../../utils/api-error';

const toDateString = (date?: Date) =>
  date ? new Date(date).toISOString().slice(0, 10) : undefined;

class ScreeningService {
  /**
   * Open the screening for an application or a tenant. If one already exists
   * it's returned instead, so admins can't end up with duplicates.
   */
  async open(
    admin: AuthenticatedUser,
    { applicationId, tenantId }: { applicationId?: string; tenantId?: string },
  ) {
    const existing = await screeningRepository.findOne(
      applicationId ? { application: applicationId } : { tenant: tenantId },
    );
    if (existing) return { screening: existing, created: false };

    const createdBy = new Types.ObjectId(admin.userId);

    if (applicationId) {
      const application = await applicationRepository.findById(applicationId);
      if (!application) throw ApiError.notFound('Application not found');

      const property = await propertyRepository.findById(String(application.property));
      if (!property) throw ApiError.notFound('Property not found');

      const { profile } = application;
      const screening = await screeningRepository.create({
        application: application._id as Types.ObjectId,
        property: application.property,
        landlord: idOf(property.owner),
        subject: {
          firstName: profile.firstName,
          lastName: profile.lastName,
          email: profile.email,
          dateOfBirth: profile.dateOfBirth,
        },
        createdBy,
      });
      await applicationRepository.update(applicationId, {
        screening: screening._id as Types.ObjectId,
      });

      return { screening, created: true };
    }

    const tenant = await tenantService.findById(tenantId!);
    if (!tenant) throw ApiError.notFound('Tenant not found');

    const screening = await screeningRepository.create({
      tenant: tenant._id as Types.ObjectId,
      property: tenant.property,
      landlord: tenant.owner,
      subject: {
        firstName: tenant.firstName,
        lastName: tenant.lastName,
        email: tenant.email,
        dateOfBirth: tenant.dateOfBirth,
      },
      createdBy,
    });

    return { screening, created: true };
  }

  /** Admins see every screening; landlords see those for their properties. */
  async getAll(user: AuthenticatedUser, filters: IScreeningFilters, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const filter = {
      ...screeningRepository.buildFilter(filters),
      ...ownerScope(user, 'landlord'),
    };
    const { data, total } = await screeningRepository.findAll(filter, skip, limit);

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  async getById(id: string, user: AuthenticatedUser) {
    const screening = await screeningRepository.findByIdPopulated(id);

    if (
      !screening ||
      (user.role !== UserRoles.ADMIN && String(screening.landlord) !== user.userId)
    ) {
      throw ApiError.notFound('Screening not found');
    }

    return screening;
  }

  /** Record manual checks, notes and supporting documents. */
  async update(id: string, data: IUpdateScreeningData) {
    const screening = await this.findInProgress(id);
    const removedDocuments = data.documents
      ? findRemovedMedia(screening.documents, data.documents)
      : [];

    MANUAL_CHECKS.forEach((check) => {
      if (data[check]) screening[check] = data[check]!;
    });
    if (data.documents) screening.documents = data.documents;
    if (data.adminNotes !== undefined) screening.adminNotes = data.adminNotes;

    await screening.save();
    await cloudinaryService.deleteMedia(removedDocuments);

    return this.getPopulated(id);
  }

  /**
   * Check a NIN or BVN with the identity provider. Only runs when an admin asks;
   * each run is kept (with the ID masked) so the history is visible.
   */
  async runIdentityCheck(id: string, admin: AuthenticatedUser, data: IRunIdentityCheckData) {
    const screening = await this.findInProgress(id);

    const result = await getIdentityProvider().verify({
      idType: data.idType,
      idNumber: data.idNumber,
      firstName: data.firstName ?? screening.subject.firstName,
      lastName: data.lastName ?? screening.subject.lastName,
      dateOfBirth: data.dateOfBirth ?? toDateString(screening.subject.dateOfBirth),
    });

    screening.identityChecks.push({
      idType: data.idType,
      idNumberLast4: data.idNumber.slice(-4),
      provider: result.provider,
      status: result.status,
      checks: result.checks,
      checkedAt: new Date(),
      checkedBy: new Types.ObjectId(admin.userId),
    });
    await screening.save();

    return this.getPopulated(id);
  }

  async decide(
    id: string,
    admin: AuthenticatedUser,
    { result, note }: { result: ScreeningStatus.PASSED | ScreeningStatus.FAILED; note?: string },
  ) {
    const screening = await this.findInProgress(id);

    screening.status = result;
    screening.decisionNote = note;
    screening.decidedBy = new Types.ObjectId(admin.userId);
    screening.decidedAt = new Date();
    await screening.save();

    return this.getPopulated(id);
  }

  private async getPopulated(id: string) {
    return screeningRepository.findByIdPopulated(id);
  }

  private async findInProgress(id: string): Promise<IScreeningDocument> {
    const screening = await screeningRepository.findOne({ _id: id });

    if (!screening) {
      throw ApiError.notFound('Screening not found');
    }

    if (screening.status !== ScreeningStatus.IN_PROGRESS) {
      throw ApiError.badRequest(`This screening has already ${screening.status}`);
    }

    return screening;
  }
}

export const screeningService = new ScreeningService();
export default screeningService;
