'use client';

import { useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { SERVICE_CATEGORIES } from '@/constants/service';
import { Vendor } from '@/types/service-request';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const inputClass =
  'w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400';

const TEXT_FIELDS = [
  ['name', 'Business name *'],
  ['contactName', 'Contact person'],
  ['phone', 'Phone *'],
  ['email', 'Email'],
  ['bankName', 'Bank'],
  ['accountName', 'Account name'],
  ['accountNumber', 'Account number'],
] as const;

type VendorFormValues = Omit<Vendor, '_id'>;

const toFormValues = (vendor: Vendor | null): VendorFormValues => ({
  name: vendor?.name ?? '',
  contactName: vendor?.contactName ?? '',
  phone: vendor?.phone ?? '',
  email: vendor?.email ?? '',
  services: vendor?.services ?? [],
  bankName: vendor?.bankName ?? '',
  accountName: vendor?.accountName ?? '',
  accountNumber: vendor?.accountNumber ?? '',
  notes: vendor?.notes ?? '',
  isActive: vendor?.isActive ?? true,
});

/** Add or edit a vendor. Mount it with a `key` so it resets for each vendor. */
export default function VendorForm({
  vendor,
  onClose,
  onSaved,
}: {
  /** null = add a new vendor */
  vendor: Vendor | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState<VendorFormValues>(() => toFormValues(vendor));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleService = (service: string) =>
    setValues((prev) => ({
      ...prev,
      services: prev.services.includes(service)
        ? prev.services.filter((s) => s !== service)
        : [...prev.services, service],
    }));

  const handleSubmit = async () => {
    if (!values.name.trim() || !values.phone.trim()) {
      setError('Name and phone are required');
      return;
    }
    setSubmitting(true);
    try {
      if (vendor) {
        await api.put(urlBuilder.vendors.update(vendor._id), values);
      } else {
        await api.post(urlBuilder.vendors.create(), values);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save vendor'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-black border border-white/10 text-white max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{vendor ? 'Edit Vendor' : 'Add Vendor'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TEXT_FIELDS.map(([field, label]) => (
              <div key={field}>
                <label className="block text-sm font-medium text-white mb-1">{label}</label>
                <input
                  value={values[field] ?? ''}
                  onChange={(e) => setValues((prev) => ({ ...prev, [field]: e.target.value }))}
                  className={inputClass}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">Services offered</label>
            <div className="flex flex-wrap gap-2">
              {[...SERVICE_CATEGORIES, { value: 'other', label: 'Other' }].map((category) => (
                <button
                  key={category.value}
                  type="button"
                  onClick={() => toggleService(category.value)}
                  className={`px-3 py-1 rounded text-sm transition-colors ${
                    values.services.includes(category.value)
                      ? 'bg-yellow-400 text-black font-medium'
                      : 'bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Notes</label>
            <textarea
              value={values.notes}
              onChange={(e) => setValues((prev) => ({ ...prev, notes: e.target.value }))}
              rows={2}
              maxLength={1000}
              className={inputClass}
            />
          </div>

          {vendor && (
            <label className="flex items-center gap-2 text-sm text-white">
              <input
                type="checkbox"
                checked={values.isActive}
                onChange={(e) => setValues((prev) => ({ ...prev, isActive: e.target.checked }))}
              />
              Active (can be assigned to jobs)
            </label>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <DialogFooter className="gap-4">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Saving...' : 'Save vendor'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
