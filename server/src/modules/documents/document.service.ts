import { FilterQuery, Types } from 'mongoose';
import documentRepository from './document.repository';
import { DocumentVisibility, IPropertyDocument, IUploadDocumentData } from './document.types';
import propertyRepository from '../properties/property.repository';
import tenantService from '../tenants/tenant.service';
import { UserRoles } from '../users/user.types';
import cloudinaryService from '../../services/cloudinary.service';
import { AuthenticatedUser } from '../../middleware/auth.middleware';
import { idOf } from '../../utils/id-of';
import ApiError from '../../utils/api-error';

class DocumentService {
  async upload(user: AuthenticatedUser, data: IUploadDocumentData) {
    const { propertyId, tenantId, tenancyId, title, type, file, visibility } = data;
    const uploadedBy = new Types.ObjectId(user.userId);

    // Tenant: their own tenancy, always visible to the landlord and PropEase
    if (tenancyId) {
      const tenancy = await tenantService.getMyTenancyById(tenancyId, user.userId);
      return documentRepository.create({
        property: idOf(tenancy.property),
        tenant: tenancy._id as Types.ObjectId,
        landlord: tenancy.owner,
        title,
        type,
        file,
        visibility: DocumentVisibility.SHARED,
        uploadedBy,
      });
    }

    // Landlord or admin: a property they manage, optionally one of its tenancies
    const property = await propertyRepository.findManageable(propertyId!, user);
    if (!property) {
      throw ApiError.notFound(
        'Property not found or you do not have permission to add documents to it',
      );
    }

    const tenant = tenantId ? await tenantService.findById(tenantId) : null;
    if (tenantId && (!tenant || String(tenant.property) !== String(property._id))) {
      throw ApiError.notFound('Tenant not found in this property');
    }

    // Only admins can hide a document from the landlord
    if (visibility === DocumentVisibility.ADMIN && user.role !== UserRoles.ADMIN) {
      throw ApiError.forbidden('Only PropEase admins can make admin-only documents');
    }

    return documentRepository.create({
      property: property._id as Types.ObjectId,
      tenant: tenant?._id as Types.ObjectId | undefined,
      landlord: property.owner,
      title,
      type,
      file,
      visibility: visibility ?? DocumentVisibility.SHARED,
      uploadedBy,
    });
  }

  /** Landlords/admins list a property's documents. */
  async getForProperty(user: AuthenticatedUser, propertyId: string) {
    const property = await propertyRepository.findManageable(propertyId, user);
    if (!property) {
      throw ApiError.notFound('Property not found');
    }

    const filter: FilterQuery<IPropertyDocument> = { property: property._id };
    if (user.role !== UserRoles.ADMIN) {
      filter.visibility = { $in: [DocumentVisibility.SHARED, DocumentVisibility.LANDLORD] };
    }

    return documentRepository.findAll(filter);
  }

  /** A tenant's documents: shared ones for their tenancy, plus shared property-wide ones. */
  async getForTenancy(user: AuthenticatedUser, tenancyId: string) {
    const tenancy = await tenantService.getMyTenancyById(tenancyId, user.userId);

    return documentRepository.findAll({
      visibility: DocumentVisibility.SHARED,
      $or: [
        { tenant: tenancy._id },
        { property: idOf(tenancy.property), tenant: { $exists: false } },
      ],
    });
  }

  /** Admins can delete any document; others only what they uploaded. */
  async delete(id: string, user: AuthenticatedUser) {
    const document = await documentRepository.findById(id);

    if (!document) {
      throw ApiError.notFound('Document not found');
    }

    if (user.role !== UserRoles.ADMIN && String(document.uploadedBy) !== user.userId) {
      throw ApiError.forbidden('You can only delete documents you uploaded');
    }

    await documentRepository.delete(id);
    await cloudinaryService.deleteMedia([document.file]);
  }
}

export const documentService = new DocumentService();
export default documentService;
