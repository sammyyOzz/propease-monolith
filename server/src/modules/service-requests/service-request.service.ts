import { Types } from 'mongoose';
import serviceRequestRepository from './service-request.repository';
import {
  ICompleteServiceRequestData,
  ICreateServiceRequestData,
  IServiceRequestDocument,
  IServiceRequestFilters,
  ServiceRequestKind,
  ServiceRequestStatus,
} from './service-request.types';
import tenantService from '../tenants/tenant.service';
import propertyRepository from '../properties/property.repository';
import unitRepository from '../units/unit.repository';
import vendorService from '../vendors/vendor.service';
import expenseService from '../expenses/expense.service';
import paymentService from '../payments/payment.service';
import { CostBearer, ExpenseCategory } from '../expenses/expense.types';
import { UserRoles } from '../users/user.types';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { IPaginationParams } from '../../types/pagination.types';
import { PaginationHelper } from '../../utils/pagination';
import { ownerScope } from '../../utils/owner-scope';
import { idOf } from '../../utils/id-of';
import ApiError from '../../utils/api-error';

const OPEN_STATUSES = [
  ServiceRequestStatus.OPEN,
  ServiceRequestStatus.ASSIGNED,
  ServiceRequestStatus.IN_PROGRESS,
];

const toKobo = (naira: number) => Math.round(naira * 100);

class ServiceRequestService {
  async create(user: AuthenticatedUser, data: ICreateServiceRequestData) {
    const { tenancyId, propertyId, unitId, ...details } = data;
    const raisedBy = new Types.ObjectId(user.userId);

    // Tenant: the request is for their own unit
    if (tenancyId) {
      const tenancy = await tenantService.getMyTenancyById(tenancyId, user.userId);
      return serviceRequestRepository.create({
        ...details,
        property: idOf(tenancy.property),
        unit: idOf(tenancy.unit),
        tenant: tenancy._id as Types.ObjectId,
        landlord: tenancy.owner,
        raisedBy,
      });
    }

    // Landlord or admin: any unit (or the whole property) they manage
    const property = await propertyRepository.findManageable(propertyId!, user);
    if (!property) {
      throw ApiError.notFound(
        'Property not found or you do not have permission to raise requests on it',
      );
    }

    const unit = unitId ? await unitRepository.findByIdAndProperty(unitId, propertyId!) : null;
    if (unitId && !unit) {
      throw ApiError.notFound('Unit not found in this property');
    }

    return serviceRequestRepository.create({
      ...details,
      property: property._id as Types.ObjectId,
      unit: unit?._id as Types.ObjectId | undefined,
      tenant: unit?.tenant,
      landlord: property.owner,
      raisedBy,
    });
  }

  async getMine(user: AuthenticatedUser, params: IPaginationParams) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const { data, total } = await serviceRequestRepository.findAll(
      { raisedBy: new Types.ObjectId(user.userId) },
      skip,
      limit,
    );

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  /** Admins see every request; landlords see those on their properties. */
  async getAll(
    user: AuthenticatedUser,
    filters: IServiceRequestFilters,
    params: IPaginationParams,
  ) {
    const { page, limit, skip } = PaginationHelper.validateAndNormalize(params);

    const filter = {
      ...serviceRequestRepository.buildFilter(filters),
      ...ownerScope(user, 'landlord'),
    };
    const { data, total } = await serviceRequestRepository.findAll(filter, skip, limit);

    return PaginationHelper.formatResponse(data, page, limit, total);
  }

  async getById(id: string, user: AuthenticatedUser) {
    const request = await serviceRequestRepository.findByIdPopulated(id);

    const canView =
      request &&
      (user.role === UserRoles.ADMIN ||
        String(request.landlord) === user.userId ||
        String(idOf(request.raisedBy)) === user.userId);

    if (!canView) {
      throw ApiError.notFound('Service request not found');
    }

    return request;
  }

  async assign(
    id: string,
    { vendorId, scheduledDate }: { vendorId: string; scheduledDate?: Date },
  ) {
    const request = await this.findOpen(id);
    const vendor = await vendorService.getVendorById(vendorId);

    if (!vendor.isActive) {
      throw ApiError.badRequest('This vendor is no longer active');
    }

    return serviceRequestRepository.update(id, {
      vendor: vendor._id as Types.ObjectId,
      scheduledDate,
      // Re-assigning keeps an in-progress job in progress
      status:
        request.status === ServiceRequestStatus.IN_PROGRESS
          ? ServiceRequestStatus.IN_PROGRESS
          : ServiceRequestStatus.ASSIGNED,
    });
  }

  async start(id: string) {
    const request = await this.findOpen(id);

    if (!request.vendor) {
      throw ApiError.badRequest('Assign a vendor before starting the job');
    }

    return serviceRequestRepository.update(id, { status: ServiceRequestStatus.IN_PROGRESS });
  }

  /**
   * Close a job. A cost creates an expense and a pending vendor payment, then
   * lands on whoever the admin chose: the landlord (taken off their payout),
   * the tenant (billed as a one-off charge) or PropEase.
   */
  async complete(id: string, admin: AuthenticatedUser, data: ICompleteServiceRequestData) {
    const request = await this.findOpen(id);
    const cost = toKobo(data.cost);

    if (cost > 0) {
      if (!request.vendor) {
        throw ApiError.badRequest('Assign a vendor before recording a cost');
      }
      if (!data.costBearer) {
        throw ApiError.badRequest('Choose who pays for this job');
      }
      if (data.costBearer === CostBearer.TENANT && !request.tenant) {
        throw ApiError.badRequest('There is no tenant on this unit to bill');
      }

      // Bill the tenant first: it fails if they have no account, before anything is recorded
      if (data.costBearer === CostBearer.TENANT) {
        await paymentService.createCharge({
          tenancyId: request.tenant!,
          amount: cost,
          description: request.title,
          serviceRequest: request._id as Types.ObjectId,
        });
      }

      const expense = await expenseService.create({
        property: request.property,
        unit: request.unit,
        landlord: request.landlord,
        category:
          request.kind === ServiceRequestKind.FACILITY
            ? ExpenseCategory.FACILITY
            : ExpenseCategory.MAINTENANCE,
        description: request.title,
        amount: cost,
        bearer: data.costBearer,
        serviceRequest: request._id as Types.ObjectId,
        vendor: request.vendor,
        date: new Date(),
        recordedBy: new Types.ObjectId(admin.userId),
      });

      await vendorService.createPaymentForJob({
        vendor: request.vendor,
        serviceRequest: request._id as Types.ObjectId,
        expense: expense._id as Types.ObjectId,
        property: request.property,
        amount: cost,
      });

      request.expense = expense._id as Types.ObjectId;
    }

    return serviceRequestRepository.update(id, {
      status: ServiceRequestStatus.COMPLETED,
      cost,
      costBearer: cost > 0 ? data.costBearer : undefined,
      completionNote: data.completionNote,
      completedAt: new Date(),
      expense: request.expense,
    });
  }

  /** Admins can cancel any unfinished request; whoever raised it can cancel it while it's still open. */
  async cancel(id: string, user: AuthenticatedUser, reason?: string) {
    const request = await this.findOpen(id);

    const isAdmin = user.role === UserRoles.ADMIN;
    const isRaiser = String(request.raisedBy) === user.userId;

    if (!isAdmin && !(isRaiser && request.status === ServiceRequestStatus.OPEN)) {
      throw ApiError.forbidden('You cannot cancel this request');
    }

    return serviceRequestRepository.update(id, {
      status: ServiceRequestStatus.CANCELLED,
      cancelReason: reason,
    });
  }

  private async findOpen(id: string): Promise<IServiceRequestDocument> {
    const request = await serviceRequestRepository.findById(id);

    if (!request) {
      throw ApiError.notFound('Service request not found');
    }

    if (!OPEN_STATUSES.includes(request.status)) {
      throw ApiError.badRequest(`This request is already ${request.status}`);
    }

    return request;
  }
}

export const serviceRequestService = new ServiceRequestService();
export default serviceRequestService;
