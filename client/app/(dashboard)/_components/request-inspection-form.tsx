'use client';

import { useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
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

/** Ask PropEase to inspect a property (or one unit) and send back a report. */
export default function RequestInspectionForm({
  open,
  onClose,
  onCreated,
  propertyId,
  units,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  propertyId: string;
  units: { _id: string; name: string }[];
}) {
  const [unitId, setUnitId] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    setUnitId('');
    setPreferredDate('');
    setNotes('');
    setError('');
    onClose();
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.post(urlBuilder.inspections.create(), {
        propertyId,
        unitId: unitId || undefined,
        preferredDate: preferredDate ? new Date(preferredDate).toISOString() : undefined,
        notes: notes || undefined,
      });
      onCreated();
      handleClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to request inspection'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="bg-black border border-white/10 text-white">
        <DialogHeader>
          <DialogTitle>Request Inspection</DialogTitle>
          <DialogDescription className="text-gray-400">
            PropEase will visit and send you a report with photos and videos.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">What to inspect</label>
              <select value={unitId} onChange={(e) => setUnitId(e.target.value)} className={inputClass}>
                <option value="" className="bg-black">
                  Whole property
                </option>
                {units.map((unit) => (
                  <option key={unit._id} value={unit._id} className="bg-black">
                    {unit.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-1">Preferred date</label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-1">Notes (optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={2000}
              className={inputClass}
              placeholder="Anything we should look at closely"
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
        <DialogFooter className="gap-4">
          <Button variant="outline" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Sending...' : 'Request inspection'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
