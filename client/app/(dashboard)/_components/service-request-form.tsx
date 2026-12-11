'use client';

import { useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { uploadFilesToCloudinary } from '@/lib/upload';
import { PRIORITIES, REQUEST_KINDS, SERVICE_CATEGORIES } from '@/constants/service';
import { ServiceRequestKind, ServiceRequestPriority } from '@/types/service-request';
import MediaPicker, { MediaPreview } from '@/components/media-picker';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const inputClass =
  'w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400';

const emptyForm = {
  kind: 'maintenance' as ServiceRequestKind,
  category: '',
  title: '',
  description: '',
  priority: 'medium' as ServiceRequestPriority,
  unitId: '',
};

/**
 * Raise a maintenance or facility request. Tenants pass `tenancyId`;
 * landlords/admins pass `propertyId` (and `units` to optionally pick one).
 */
export default function ServiceRequestForm({
  open,
  onClose,
  onCreated,
  tenancyId,
  propertyId,
  units = [],
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  tenancyId?: string;
  propertyId?: string;
  units?: { _id: string; name: string }[];
}) {
  const [form, setForm] = useState(emptyForm);
  const [media, setMedia] = useState<MediaPreview[]>([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof typeof emptyForm, value: string) =>
    setForm((prev) => ({
      ...prev,
      [field]: value,
      // A category belongs to one kind, so reset it when the kind changes
      ...(field === 'kind' ? { category: '' } : {}),
    }));

  const handleClose = () => {
    setForm(emptyForm);
    setMedia([]);
    setError('');
    onClose();
  };

  const handleSubmit = async () => {
    if (!form.category || form.title.trim().length < 3 || form.description.trim().length < 3) {
      setError('Choose a category and describe the problem (title and details).');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const uploaded = await uploadFilesToCloudinary(media.filter((m) => m.file).map((m) => m.file!));
      await api.post(urlBuilder.serviceRequests.create(), {
        ...(tenancyId ? { tenancyId } : { propertyId, unitId: form.unitId || undefined }),
        kind: form.kind,
        category: form.category,
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        media: uploaded,
      });
      onCreated();
      handleClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to submit request'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="bg-black border border-white/10 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Request</DialogTitle>
          <DialogDescription className="text-gray-400">
            Report a repair or ask for a facility service. PropEase will arrange a vendor.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">Type</label>
              <select value={form.kind} onChange={(e) => set('kind', e.target.value)} className={inputClass}>
                {REQUEST_KINDS.map((k) => (
                  <option key={k.value} value={k.value} className="bg-black">
                    {k.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-1">Category *</label>
              <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputClass}>
                <option value="" className="bg-black">
                  Select category
                </option>
                {SERVICE_CATEGORIES.filter((c) => c.kind === form.kind).map((c) => (
                  <option key={c.value} value={c.value} className="bg-black">
                    {c.label}
                  </option>
                ))}
                <option value="other" className="bg-black">
                  Other
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">Priority</label>
              <select value={form.priority} onChange={(e) => set('priority', e.target.value)} className={inputClass}>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value} className="bg-black">
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            {propertyId && (
              <div>
                <label className="block text-sm font-medium text-white mb-1">Unit</label>
                <select value={form.unitId} onChange={(e) => set('unitId', e.target.value)} className={inputClass}>
                  <option value="" className="bg-black">
                    Whole property
                  </option>
                  {units.map((u) => (
                    <option key={u._id} value={u._id} className="bg-black">
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Title *</label>
            <input
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              maxLength={200}
              className={inputClass}
              placeholder="e.g. Leaking kitchen tap"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-1">Details *</label>
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={3}
              maxLength={2000}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-1">Photos & Videos</label>
            <MediaPicker items={media} onChange={setMedia} accept="image/*,video/*" />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <DialogFooter className="gap-4">
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit request'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
