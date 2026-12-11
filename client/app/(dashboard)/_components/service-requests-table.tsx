'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKobo } from '@/lib/format';
import { categoryLabel, COST_BEARERS } from '@/constants/service';
import { CostBearer, ServiceRequest, ServiceRequestStatus, Vendor } from '@/types/service-request';
import StatusBadge from '@/components/status-badge';
import FilterChips from '@/components/filter-chips';
import MediaGallery from '@/components/media-gallery';
import { previewFromMedia } from '@/components/media-picker';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const STATUS_FILTERS: { value: ServiceRequestStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const ACTIVE_STATUSES: ServiceRequestStatus[] = ['open', 'assigned', 'in_progress'];

const inputClass =
  'w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400';

type Action = 'assign' | 'complete' | 'cancel';
const emptyActionForm = { vendorId: '', scheduledDate: '', cost: '', costBearer: '' as CostBearer | '', note: '' };

/**
 * Service requests list.
 * - `mine`: requests the user raised (optionally only for one tenancy); they can cancel open ones.
 * - `all`: requests on the user's properties (or every property for admins).
 * Admins (`isAdmin`) also assign vendors, start, complete and cancel jobs.
 */
export default function ServiceRequestsTable({
  mode,
  propertyId,
  tenancyId,
  isAdmin = false,
  refreshKey = 0,
  onChanged,
}: {
  mode: 'mine' | 'all';
  propertyId?: string;
  tenancyId?: string;
  isAdmin?: boolean;
  /** Change it to reload, e.g. after raising a new request */
  refreshKey?: number;
  /** Called after an action changes a request (e.g. so expenses can reload) */
  onChanged?: () => void;
}) {
  const [status, setStatus] = useState<ServiceRequestStatus | ''>('');
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [action, setAction] = useState<{ type: Action; request: ServiceRequest } | null>(null);
  const [form, setForm] = useState(emptyActionForm);
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const query = { status: status || undefined, limit: 100 };
      const response = await api.get<{ data: { data: ServiceRequest[] } }>(
        mode === 'mine'
          ? urlBuilder.serviceRequests.mine(query)
          : urlBuilder.serviceRequests.list({ ...query, propertyId })
      );
      const data = response.data.data;
      setRequests(tenancyId ? data.filter((r) => r.tenant === tenancyId) : data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load requests'));
    } finally {
      setLoading(false);
    }
  }, [mode, propertyId, tenancyId, status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on filter/refresh change
    fetchRequests();
  }, [fetchRequests, refreshKey]);

  const openAction = async (type: Action, request: ServiceRequest) => {
    setAction({ type, request });
    setForm({ ...emptyActionForm, vendorId: request.vendor?._id ?? '' });
    setActionError('');
    if (type === 'assign' && vendors.length === 0) {
      try {
        const response = await api.get<{ data: { vendors: Vendor[] } }>(urlBuilder.vendors.list({ isActive: true }));
        setVendors(response.data.vendors);
      } catch (err) {
        setActionError(getErrorMessage(err, 'Failed to load vendors'));
      }
    }
  };

  const run = async (request: () => Promise<unknown>, failure: string) => {
    setSubmitting(true);
    try {
      await request();
      setAction(null);
      await fetchRequests();
      onChanged?.();
    } catch (err) {
      const message = getErrorMessage(err, failure);
      if (action) setActionError(message);
      else setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStart = (request: ServiceRequest) =>
    run(() => api.post(urlBuilder.serviceRequests.start(request._id), {}), 'Failed to start job');

  const handleSubmitAction = () => {
    if (!action) return;
    const { type, request } = action;

    if (type === 'assign') {
      if (!form.vendorId) return setActionError('Choose a vendor');
      return run(
        () =>
          api.post(urlBuilder.serviceRequests.assign(request._id), {
            vendorId: form.vendorId,
            scheduledDate: form.scheduledDate ? new Date(form.scheduledDate).toISOString() : undefined,
          }),
        'Failed to assign vendor'
      );
    }

    if (type === 'complete') {
      const cost = form.cost ? parseFloat(form.cost) : 0;
      if (Number.isNaN(cost) || cost < 0) return setActionError('Enter a valid cost (0 if nothing to pay)');
      if (cost > 0 && !form.costBearer) return setActionError('Choose who pays for this job');
      return run(
        () =>
          api.post(urlBuilder.serviceRequests.complete(request._id), {
            cost,
            costBearer: cost > 0 ? form.costBearer : undefined,
            completionNote: form.note || undefined,
          }),
        'Failed to complete job'
      );
    }

    return run(
      () => api.post(urlBuilder.serviceRequests.cancel(request._id), { reason: form.note || undefined }),
      'Failed to cancel request'
    );
  };

  const colSpan = propertyId ? 7 : 8;

  return (
    <div>
      <FilterChips options={STATUS_FILTERS} value={status} onChange={setStatus} />

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {loading ? (
        <p className="text-gray-400 py-8 text-center">Loading requests...</p>
      ) : requests.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">No requests found.</p>
      ) : (
        <div className="border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full stack-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-3 px-4 w-8"></th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Request</th>
                {!propertyId && <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Property</th>}
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Unit</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Priority</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Vendor</th>
                <th className="py-3 px-4"></th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => {
                const expanded = expandedId === request._id;
                const active = ACTIVE_STATUSES.includes(request.status);
                const canSelfCancel = !isAdmin && mode === 'mine' && request.status === 'open';
                return (
                  <Fragment key={request._id}>
                    <tr className="border-b border-white/10">
                      <td className="py-3 px-4 stack-toggle">
                        <button
                          onClick={() => setExpandedId(expanded ? null : request._id)}
                          className="text-gray-400 hover:text-white"
                          aria-label={expanded ? 'Hide details' : 'Show details'}
                        >
                          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-white">{request.title}</p>
                        <p className="text-gray-400 text-xs">
                          {categoryLabel(request.category)} · {request.kind === 'facility' ? 'Facility' : 'Maintenance'} ·{' '}
                          {formatDate(request.createdAt)}
                        </p>
                      </td>
                      {!propertyId && <td data-label="Property" className="py-3 px-4 text-gray-300">{request.property?.title}</td>}
                      <td data-label="Unit" className="py-3 px-4 text-gray-300">{request.unit?.name ?? 'Whole property'}</td>
                      <td data-label="Priority" className="py-3 px-4 text-gray-300 capitalize">{request.priority}</td>
                      <td data-label="Status" className="py-3 px-4">
                        <StatusBadge status={request.status} />
                      </td>
                      <td data-label="Vendor" className="py-3 px-4 text-gray-300">{request.vendor?.name ?? '—'}</td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end max-lg:justify-start gap-2">
                          {isAdmin && active && (
                            <>
                              <Button size="sm" variant="outline" onClick={() => openAction('assign', request)}>
                                {request.vendor ? 'Reassign' : 'Assign'}
                              </Button>
                              {request.status === 'assigned' && (
                                <Button size="sm" variant="outline" disabled={submitting} onClick={() => handleStart(request)}>
                                  Start
                                </Button>
                              )}
                              <Button size="sm" onClick={() => openAction('complete', request)}>
                                Complete
                              </Button>
                            </>
                          )}
                          {((isAdmin && active) || canSelfCancel) && (
                            <Button size="sm" variant="outline" onClick={() => openAction('cancel', request)}>
                              Cancel
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="border-b border-white/10 bg-white/5">
                        <td></td>
                        <td colSpan={colSpan} className="py-4 px-4 text-sm text-gray-300 space-y-1">
                          <p className="whitespace-pre-wrap">{request.description}</p>
                          <p>
                            <span className="text-gray-400">Raised by:</span> {request.raisedBy?.firstName}{' '}
                            {request.raisedBy?.lastName}
                          </p>
                          {request.scheduledDate && (
                            <p>
                              <span className="text-gray-400">Scheduled:</span> {formatDate(request.scheduledDate)}
                            </p>
                          )}
                          {request.status === 'completed' && (
                            <p>
                              <span className="text-gray-400">Completed:</span>{' '}
                              {request.completedAt && formatDate(request.completedAt)}
                              {!!request.cost &&
                                ` · ${formatKobo(request.cost)} paid by ${
                                  request.costBearer === 'propease' ? 'PropEase' : request.costBearer
                                }`}
                              {request.completionNote && ` · ${request.completionNote}`}
                            </p>
                          )}
                          {request.cancelReason && (
                            <p>
                              <span className="text-gray-400">Cancelled:</span> {request.cancelReason}
                            </p>
                          )}
                          <MediaGallery items={(request.media ?? []).map(previewFromMedia)} />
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

      <Dialog open={!!action} onOpenChange={(open) => !open && setAction(null)}>
        <DialogContent className="bg-black border border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>
              {action?.type === 'assign' ? 'Assign Vendor' : action?.type === 'complete' ? 'Complete Job' : 'Cancel Request'}
            </DialogTitle>
            <DialogDescription className="text-gray-400">{action?.request.title}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {action?.type === 'assign' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Vendor *</label>
                  <select
                    value={form.vendorId}
                    onChange={(e) => setForm((prev) => ({ ...prev, vendorId: e.target.value }))}
                    className={inputClass}
                  >
                    <option value="" className="bg-black">
                      Select vendor
                    </option>
                    {vendors.map((vendor) => (
                      <option key={vendor._id} value={vendor._id} className="bg-black">
                        {vendor.name}
                        {vendor.services.includes(action.request.category) ? ' ★' : ''}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">★ offers {categoryLabel(action.request.category).toLowerCase()}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Scheduled date</label>
                  <input
                    type="date"
                    value={form.scheduledDate}
                    onChange={(e) => setForm((prev) => ({ ...prev, scheduledDate: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </>
            )}

            {action?.type === 'complete' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-1">Cost (₦)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.cost}
                      onChange={(e) => setForm((prev) => ({ ...prev, cost: e.target.value }))}
                      className={inputClass}
                      placeholder="0 if nothing to pay"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white mb-1">Who pays</label>
                    <select
                      value={form.costBearer}
                      onChange={(e) => setForm((prev) => ({ ...prev, costBearer: e.target.value as CostBearer }))}
                      className={inputClass}
                    >
                      <option value="" className="bg-black">
                        Select
                      </option>
                      {COST_BEARERS.map((bearer) => (
                        <option key={bearer.value} value={bearer.value} className="bg-black">
                          {bearer.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  A cost creates a pending vendor payment. Landlord costs come off their payout; tenant costs are billed to the
                  tenant.
                </p>
              </>
            )}

            {(action?.type === 'complete' || action?.type === 'cancel') && (
              <div>
                <label className="block text-sm font-medium text-white mb-1">
                  {action.type === 'complete' ? 'Completion note' : 'Reason'} (optional)
                </label>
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
              onClick={handleSubmitAction}
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : action?.type === 'assign'
                  ? 'Assign'
                  : action?.type === 'complete'
                    ? 'Complete job'
                    : 'Cancel request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
