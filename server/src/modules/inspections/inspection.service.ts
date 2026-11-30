import { Types } from 'mongoose';
import inspectionRepository from './inspection.repository';
import {
  IInspectionDocument,
  IInspectionFilters,
  InspectionStatus,
  IRequestInspectionData,
  ISubmitReportData,
} from './inspection.types';
import propertyRepository from '../properties/property.repository';
import unitRepository from '../units/unit.repository';
import { UserRoles } from '../users/user.types';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { ownerScope } from '../../utils/owner-scope';
import ApiError from '../../utils/api-error';
import userRepository from '../users/user.repository';
import { notifications } from '../../services/email/notifications';

const OPEN_STATUSES = [InspectionStatus.REQUESTED, InspectionStatus.SCHEDULED];

class InspectionService {
  /** Landlords request inspections of their properties; admins can request any. */
  async request(
    user: AuthenticatedUser,
    { propertyId, unitId, preferredDate, notes }: IRequestInspectionData,
  ) {
    const property = await propertyRepository.findManageable(propertyId, user);
    if (!property) {
      throw ApiError.notFound('Property not found or you do not have permission to inspect it');
    }

    const unit = unitId ? await unitRepository.findByIdAndProperty(unitId, propertyId) : null;
    if (unitId && !unit) {
      throw ApiError.notFound('Unit not found in this property');
    }

    return inspectionRepository.create({
      property: property._id as Types.ObjectId,
      unit: unit?._id as Types.ObjectId | undefined,
      landlord: property.owner,
      requestedBy: new Types.ObjectId(user.userId),
      preferredDate,
      notes,
    });
  }

  /** Admins see every inspection; landlords see those on their properties. */
  async getAll(user: AuthenticatedUser, filters: IInspectionFilters, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const filter = {
      ...inspectionRepository.buildFilter(filters),
      ...ownerScope(user, 'landlord'),
    };
    const { data, total } = await inspectionRepository.findAll(filter, skip, limit);

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  async getById(id: string, user: AuthenticatedUser) {
    const inspection = await inspectionRepository.findByIdPopulated(id);

    if (
      !inspection ||
      (user.role !== UserRoles.ADMIN && String(inspection.landlord) !== user.userId)
    ) {
      throw ApiError.notFound('Inspection not found');
    }

    return inspection;
  }

  /** Set (or change) the visit date and who will inspect. */
  async schedule(
    id: string,
    { scheduledDate, inspector }: { scheduledDate: Date; inspector: string },
  ) {
    await this.findOpen(id);

    return inspectionRepository.update(id, {
      scheduledDate,
      inspector,
      status: InspectionStatus.SCHEDULED,
    });
  }

  async submitReport(id: string, admin: AuthenticatedUser, data: ISubmitReportData) {
    const inspection = await this.findOpen(id);

    if (inspection.status !== InspectionStatus.SCHEDULED) {
      throw ApiError.badRequest('Schedule the inspection before submitting a report');
    }

    const completed = await inspectionRepository.update(id, {
      status: InspectionStatus.COMPLETED,
      report: {
        summary: data.summary,
        condition: data.condition,
        findings: data.findings,
        media: data.media ?? [],
        submittedAt: new Date(),
        submittedBy: new Types.ObjectId(admin.userId),
      },
    });

    const landlord = await userRepository.findById(String(inspection.landlord));
    if (landlord && completed) {
      notifications.inspectionReport({
        to: landlord.email,
        name: landlord.firstName,
        propertyTitle: (completed.property as unknown as { title: string }).title,
        condition: data.condition,
        propertyId: String(inspection.property),
      });
    }

    return completed;
  }

  /** Admins can cancel any open inspection; the landlord can cancel theirs until it's scheduled. */
  async cancel(id: string, user: AuthenticatedUser, reason?: string) {
    const inspection = await this.findOpen(id);

    const isAdmin = user.role === UserRoles.ADMIN;
    const isLandlord = String(inspection.landlord) === user.userId;

    if (!isAdmin && !(isLandlord && inspection.status === InspectionStatus.REQUESTED)) {
      throw ApiError.forbidden('You cannot cancel this inspection');
    }

    return inspectionRepository.update(id, {
      status: InspectionStatus.CANCELLED,
      cancelReason: reason,
    });
  }

  private async findOpen(id: string): Promise<IInspectionDocument> {
    const inspection = await inspectionRepository.findById(id);

    if (!inspection) {
      throw ApiError.notFound('Inspection not found');
    }

    if (!OPEN_STATUSES.includes(inspection.status)) {
      throw ApiError.badRequest(`This inspection is already ${inspection.status}`);
    }

    return inspection;
  }
}

export const inspectionService = new InspectionService();
export default inspectionService;
