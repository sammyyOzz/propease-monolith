'use client';

import { useCallback, useEffect, useState } from 'react';
import { FileText, Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { urlBuilder } from '@/lib/query-builder';
import { uploadToCloudinary } from '@/lib/upload';
import { formatDate } from '@/lib/format';
import { DocumentType, DocumentVisibility, PropertyDocument } from '@/types/document';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: 'lease', label: 'Lease' },
  { value: 'agreement', label: 'Agreement' },
  { value: 'id', label: 'ID' },
  { value: 'receipt', label: 'Receipt' },
  { value: 'report', label: 'Report' },
  { value: 'other', label: 'Other' },
];

const VISIBILITY_LABELS: Record<DocumentVisibility, string> = {
  shared: 'Landlord & tenant',
  landlord: 'Landlord only',
  admin: 'PropEase only',
};

const inputClass =
  'w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400';

const emptyForm = { title: '', type: 'lease' as DocumentType, visibility: 'shared' as DocumentVisibility, tenantId: '' };

/**
 * Documents for a property (landlords/admins: pass `propertyId` and its
 * `tenants`) or for a tenancy (tenants: pass `tenancyId`).
 */
export default function DocumentsSection({
  propertyId,
  tenancyId,
  tenants = [],
}: {
  propertyId?: string;
  tenancyId?: string;
  tenants?: { _id: string; name: string }[];
}) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [documents, setDocuments] = useState<PropertyDocument[]>([]);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchDocuments = useCallback(async () => {
    try {
      const response = await api.get<{ data: { documents: PropertyDocument[] } }>(
        urlBuilder.documents.list(tenancyId ? { tenancyId } : { propertyId: propertyId! })
      );
      setDocuments(response.data.documents);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load documents'));
    }
  }, [propertyId, tenancyId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    fetchDocuments();
  }, [fetchDocuments]);

  const closeDialog = () => {
    setOpen(false);
    setForm(emptyForm);
    setFile(null);
    setFormError('');
  };

  const handleUpload = async () => {
    if (!form.title.trim() || !file) {
      setFormError('Add a title and choose a file');
      return;
    }
    setSubmitting(true);
    try {
      const uploaded = await uploadToCloudinary(file);
      await api.post(urlBuilder.documents.upload(), {
        ...(tenancyId
          ? { tenancyId }
          : { propertyId, tenantId: form.tenantId || undefined, visibility: form.visibility }),
        title: form.title.trim(),
        type: form.type,
        file: uploaded,
      });
      closeDialog();
      await fetchDocuments();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Failed to upload document'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (document: PropertyDocument) => {
    if (!window.confirm(`Delete "${document.title}"?`)) return;
    try {
      await api.del(urlBuilder.documents.delete(document._id));
      await fetchDocuments();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete document'));
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">Documents</h2>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          Upload
        </Button>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {documents.length === 0 ? (
        <p className="text-gray-400 text-sm">No documents yet.</p>
      ) : (
        <div className="border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full stack-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['Document', 'For', ...(tenancyId ? [] : ['Visible to']), 'Uploaded', ''].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {documents.map((document) => (
                <tr key={document._id} className="border-b border-white/10 last:border-b-0">
                  <td className="py-3 px-4">
                    <a
                      href={document.file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-white hover:text-yellow-400"
                    >
                      <FileText size={16} />
                      {document.title}
                    </a>
                    <span className="block text-xs text-gray-500 capitalize">{document.type}</span>
                  </td>
                  <td data-label="For" className="py-3 px-4 text-gray-300">
                    {document.tenant ? `${document.tenant.firstName} ${document.tenant.lastName}` : 'Whole property'}
                  </td>
                  {!tenancyId && <td data-label="Visible to" className="py-3 px-4 text-gray-300">{VISIBILITY_LABELS[document.visibility]}</td>}
                  <td data-label="Uploaded" className="py-3 px-4 text-gray-300 text-sm">
                    {formatDate(document.createdAt)}
                    <span className="block text-xs text-gray-500">
                      {document.uploadedBy?.firstName} {document.uploadedBy?.lastName}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right max-lg:text-left">
                    {(isAdmin || document.uploadedBy?._id === user?._id) && (
                      <button
                        onClick={() => handleDelete(document)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                        aria-label={`Delete ${document.title}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={(isOpen) => !isOpen && closeDialog()}>
        <DialogContent className="bg-black border border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
            <DialogDescription className="text-gray-400">
              {tenancyId ? 'Your landlord and PropEase will be able to see it.' : 'PDFs, images or other files.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                maxLength={200}
                className={inputClass}
                placeholder="e.g. Tenancy agreement 2027"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as DocumentType }))}
                  className={inputClass}
                >
                  {DOCUMENT_TYPES.map((t) => (
                    <option key={t.value} value={t.value} className="bg-black">
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              {!tenancyId && (
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Visible to</label>
                  <select
                    value={form.visibility}
                    onChange={(e) => setForm((prev) => ({ ...prev, visibility: e.target.value as DocumentVisibility }))}
                    className={inputClass}
                  >
                    {(Object.keys(VISIBILITY_LABELS) as DocumentVisibility[])
                      .filter((v) => isAdmin || v !== 'admin')
                      .map((v) => (
                        <option key={v} value={v} className="bg-black">
                          {VISIBILITY_LABELS[v]}
                        </option>
                      ))}
                  </select>
                </div>
              )}
            </div>
            {!tenancyId && tenants.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-white mb-1">For</label>
                <select
                  value={form.tenantId}
                  onChange={(e) => setForm((prev) => ({ ...prev, tenantId: e.target.value }))}
                  className={inputClass}
                >
                  <option value="" className="bg-black">
                    Whole property (all tenants)
                  </option>
                  {tenants.map((t) => (
                    <option key={t._id} value={t._id} className="bg-black">
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-white mb-1">File *</label>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-yellow-400 file:text-black hover:file:bg-yellow-300"
              />
            </div>
            {formError && <p className="text-sm text-red-500">{formError}</p>}
          </div>
          <DialogFooter className="gap-4">
            <Button variant="outline" onClick={closeDialog} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleUpload} disabled={submitting}>
              {submitting ? 'Uploading...' : 'Upload'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
