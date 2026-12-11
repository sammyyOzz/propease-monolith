'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { uploadFilesToCloudinary } from '@/lib/upload';
import { formatDate } from '@/lib/format';
import { Inspection, InspectionStatus, PropertyCondition } from '@/types/inspection';
import StatusBadge from '@/components/status-badge';
import FilterChips from '@/components/filter-chips';
import MediaGallery from '@/components/media-gallery';
import MediaPicker, { MediaPreview, previewFromMedia } from '@/components/media-picker';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const STATUS_FILTERS: { value: InspectionStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'requested', label: 'Requested' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const CONDITIONS: PropertyCondition[] = ['excellent', 'good', 'fair', 'poor'];

const inputClass =
  'w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400';

type Action = 'schedule' | 'report' | 'cancel';
const emptyForm = { scheduledDate: '', inspector: '', summary: '', condition: '' as PropertyCondition | '', findings: '', note: '' };

/**
 * Inspections list with each report. Landlords can cancel a request before
 * it's scheduled; admins (`isAdmin`) schedule, submit reports and cancel.
 */
export default function InspectionsTable({
  propertyId,
  isAdmin = false,
  refreshKey = 0,
}: {
  propertyId?: string;
  isAdmin?: boolean;
  refreshKey?: number;
}) {
  const [status, setStatus] = useState<InspectionStatus | ''>('');
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [action, setAction] = useState<{ type: Action; inspection: Inspection } | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [media, setMedia] = useState<MediaPreview[]>([]);
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchInspections = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<{ data: { data: Inspection[] } }>(
        urlBuilder.inspections.list({ propertyId, status: status || undefined, limit: 100 })
      );
      setInspections(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load inspections'));
    } finally {
      setLoading(false);
    }
  }, [propertyId, status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on filter/refresh change
    fetchInspections();
  }, [fetchInspections, refreshKey]);

  const openAction = (type: Action, inspection: Inspection) => {
    setAction({ type, inspection });
    setForm({
      ...emptyForm,
      scheduledDate: (inspection.scheduledDate ?? inspection.preferredDate)?.slice(0, 10) ?? '',
      inspector: inspection.inspector ?? '',
    });
    setMedia([]);
    setActionError('');
  };

  const handleSubmit = async () => {
    if (!action) return;
    const { type, inspection } = action;

    if (type === 'schedule' && (!form.scheduledDate || !form.inspector.trim())) {
      return setActionError('Enter the visit date and the inspector');
    }
    if (type === 'report' && (form.summary.trim().length < 3 || !form.condition)) {
      return setActionError('Enter a summary and choose the condition');
    }

    setSubmitting(true);
    try {
      if (type === 'schedule') {
        await api.post(urlBuilder.inspections.schedule(inspection._id), {
          scheduledDate: new Date(form.scheduledDate).toISOString(),
          inspector: form.inspector.trim(),
        });
      } else if (type === 'report') {
        const uploaded = await uploadFilesToCloudinary(media.filter((m) => m.file).map((m) => m.file!));
        await api.post(urlBuilder.inspections.report(inspection._id), {
          summary: form.summary.trim(),
          condition: form.condition,
          findings: form.findings || undefined,
          media: uploaded,
        });
      } else {
        await api.post(urlBuilder.inspections.cancel(inspection._id), { reason: form.note || undefined });
      }
      setAction(null);
      await fetchInspections();
    } catch (err) {
      setActionError(getErrorMessage(err, `Failed to ${type} inspection`));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <FilterChips options={STATUS_FILTERS} value={status} onChange={setStatus} />

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {loading ? (
        <p className="text-gray-400 py-8 text-center">Loading inspections...</p>
      ) : inspections.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">No inspections found.</p>
      ) : (
        <div className="border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full stack-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-3 px-4 w-8"></th>
                {!propertyId && <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Property</th>}
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Area</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Requested</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Visit</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Condition</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {inspections.map((inspection) => {
                const expanded = expandedId === inspection._id;
                const open = inspection.status === 'requested' || inspection.status === 'scheduled';
                const canCancel = isAdmin ? open : inspection.status === 'requested';
                return (
                  <Fragment key={inspection._id}>
                    <tr className="border-b border-white/10">
                      <td className="py-3 px-4 stack-toggle">
                        <button
                          onClick={() => setExpandedId(expanded ? null : inspection._id)}
                          className="text-gray-400 hover:text-white"
                          aria-label={expanded ? 'Hide details' : 'Show details'}
                        >
                          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                      </td>
                      {!propertyId && <td className="py-3 px-4 text-white">{inspection.property?.title}</td>}
                      <td data-label="Area" className="py-3 px-4 text-gray-300">{inspection.unit?.name ?? 'Whole property'}</td>
                      <td data-label="Requested" className="py-3 px-4 text-gray-300">
                        {formatDate(inspection.createdAt)}
                        {inspection.preferredDate && (
                          <span className="block text-xs text-gray-500">Prefers {formatDate(inspection.preferredDate)}</span>
                        )}
                      </td>
                      <td data-label="Visit" className="py-3 px-4 text-gray-300">
                        {inspection.scheduledDate ? formatDate(inspection.scheduledDate) : '—'}
                        {inspection.inspector && <span className="block text-xs text-gray-500">{inspection.inspector}</span>}
                      </td>
                      <td data-label="Status" className="py-3 px-4">
                        <StatusBadge status={inspection.status} />
                      </td>
                      <td data-label="Condition" className="py-3 px-4">
                        {inspection.report ? <StatusBadge status={inspection.report.condition} /> : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end max-lg:justify-start gap-2">
                          {isAdmin && open && (
                            <Button size="sm" variant="outline" onClick={() => openAction('schedule', inspection)}>
                              {inspection.status === 'scheduled' ? 'Reschedule' : 'Schedule'}
                            </Button>
                          )}
                          {isAdmin && inspection.status === 'scheduled' && (
                            <Button size="sm" onClick={() => openAction('report', inspection)}>
                              Submit report
                            </Button>
                          )}
                          {canCancel && (
                            <Button size="sm" variant="outline" onClick={() => openAction('cancel', inspection)}>
                              Cancel
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="border-b border-white/10 bg-white/5">
                        <td></td>
                        <td colSpan={propertyId ? 6 : 7} className="py-4 px-4 text-sm text-gray-300 space-y-1">
                          <p>
                            <span className="text-gray-400">Requested by:</span> {inspection.requestedBy?.firstName}{' '}
                            {inspection.requestedBy?.lastName}
                          </p>
                          {inspection.notes && (
                            <p>
                              <span className="text-gray-400">Notes:</span> {inspection.notes}
                            </p>
                          )}
                          {inspection.cancelReason && (
                            <p>
                              <span className="text-gray-400">Cancelled:</span> {inspection.cancelReason}
                            </p>
                          )}
                          {inspection.report && (
                            <div className="pt-2">
                              <p className="text-white font-medium">
                                Report · {formatDate(inspection.report.submittedAt)}
                              </p>
                              <p className="whitespace-pre-wrap">{inspection.report.summary}</p>
                              {inspection.report.findings && (
                                <p className="whitespace-pre-wrap">
                                  <span className="text-gray-400">Findings:</span> {inspection.report.findings}
                                </p>
                              )}
                              <MediaGallery items={inspection.report.media.map(previewFromMedia)} />
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!action} onOpenChange={(isOpen) => !isOpen && setAction(null)}>
        <DialogContent className="bg-black border border-white/10 text-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {action?.type === 'schedule'
                ? 'Schedule Inspection'
                : action?.type === 'report'
                  ? 'Submit Inspection Report'
                  : 'Cancel Inspection'}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {action?.inspection.property?.title} — {action?.inspection.unit?.name ?? 'Whole property'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {action?.type === 'schedule' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Visit date *</label>
                  <input
                    type="date"
                    value={form.scheduledDate}
                    onChange={(e) => setForm((prev) => ({ ...prev, scheduledDate: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Inspector *</label>
                  <input
                    value={form.inspector}
                    onChange={(e) => setForm((prev) => ({ ...prev, inspector: e.target.value }))}
                    className={inputClass}
                    placeholder="Who will visit"
                  />
                </div>
              </div>
            )}

            {action?.type === 'report' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Overall condition *</label>
                  <select
                    value={form.condition}
                    onChange={(e) => setForm((prev) => ({ ...prev, condition: e.target.value as PropertyCondition }))}
                    className={inputClass}
                  >
                    <option value="" className="bg-black">
                      Select
                    </option>
                    {CONDITIONS.map((condition) => (
                      <option key={condition} value={condition} className="bg-black capitalize">
                        {condition[0].toUpperCase() + condition.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Summary *</label>
                  <textarea
                    value={form.summary}
                    onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
                    rows={3}
                    maxLength={2000}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Findings (optional)</label>
                  <textarea
                    value={form.findings}
                    onChange={(e) => setForm((prev) => ({ ...prev, findings: e.target.value }))}
                    rows={3}
                    maxLength={5000}
                    className={inputClass}
                    placeholder="Issues found, things to fix"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Photos, videos & documents</label>
                  <MediaPicker items={media} onChange={setMedia} accept="image/*,video/*,application/pdf" />
                </div>
              </>
            )}

            {action?.type === 'cancel' && (
              <div>
                <label className="block text-sm font-medium text-white mb-1">Reason (optional)</label>
                <textarea
                  value={form.note}
                  onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                  rows={3}
                  maxLength={1000}
                  className={inputClass}
                />
              </div>
            )}

            {actionError && <p className="text-sm text-red-500">{actionError}</p>}
          </div>

          <DialogFooter className="gap-4">
            <Button variant="outline" onClick={() => setAction(null)} disabled={submitting}>
              Close
            </Button>
            <Button
              variant={action?.type === 'cancel' ? 'destructive' : 'default'}
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : action?.type === 'schedule'
                  ? 'Save schedule'
                  : action?.type === 'report'
                    ? 'Submit report'
                    : 'Cancel inspection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
