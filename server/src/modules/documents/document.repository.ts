import { FilterQuery } from 'mongoose';
import PropertyDocument from './document.model';
import { IPropertyDocument, IPropertyDocumentDocument } from './document.types';

class DocumentRepository {
  async create(data: Partial<IPropertyDocument>): Promise<IPropertyDocumentDocument> {
    return PropertyDocument.create(data);
  }

  async findById(id: string): Promise<IPropertyDocumentDocument | null> {
    return PropertyDocument.findById(id);
  }

  async findAll(filter: FilterQuery<IPropertyDocument>): Promise<IPropertyDocumentDocument[]> {
    return PropertyDocument.find(filter)
      .populate('tenant', 'firstName lastName')
      .populate('uploadedBy', 'firstName lastName')
      .sort({ createdAt: -1 });
  }

  async delete(id: string) {
    await PropertyDocument.deleteOne({ _id: id });
  }
}

export const documentRepository = new DocumentRepository();
export default documentRepository;
