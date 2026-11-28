'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate } from '@/lib/format';
import { Application, ApplicationStatus } from '@/types/application';
import StatusBadge from '@/components/status-badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const STATUS_FILTERS: { value: ApplicationStatus | ''; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
  { value: '', label: 'All' },
];

const inputClass =
  'w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400';

const emptyLease = { leaseStartDate: '', leaseEndDate: '', moveInDate: '', reviewNote: '' };

/**
 * Rental applications list. Admins (`canReview`) can approve or reject;
 * landlords get a read-only view of applications on their properties.
 */
export default function ApplicationsTable({
  propertyId,
  canReview,
}: {
  propertyId?: string;
  canReview: boolean;
}) {
  const [status, setStatus] = useState<ApplicationStatus | ''>('pending');
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reviewing, setReviewing] = useState<{ application: Application; action: 'approve' | 'reject' } | null>(null);
  const [reviewForm, setReviewForm] = useState(emptyLease);
  const [reviewError, setReviewError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<{ data: { data: Application[] } }>(
        urlBuilder.applications.list({ propertyId, status, limit: 100 })
      );
      setApplications(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load applications'));
    } finally {
      setLoading(false);
    }
  }, [propertyId, status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on filter change
    fetchApplications();
  }, [fetchApplications]);

  const openReview = (application: Application, action: 'approve' | 'reject') => {
    setReviewing({ application, action });
    setReviewForm({
      ...emptyLease,
      moveInDate: application.desiredMoveInDate?.slice(0, 10) ?? '',
      leaseStartDate: application.desiredMoveInDate?.slice(0, 10) ?? '',
    });
    setReviewError('');
  };

  const handleReview = async () => {
    if (!reviewing) return;
    const { application, action } = reviewing;

    if (action === 'approve') {
      const { leaseStartDate, leaseEndDate, moveInDate } = reviewForm;
      if (!leaseStartDate || !leaseEndDate || !moveInDate) {
        setReviewError('Lease start, lease end and move-in dates are required');
        return;
      }
      if (new Date(leaseEndDate) <= new Date(leaseStartDate)) {
        setReviewError('Lease end date must be after the start date');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (action === 'approve') {
        await api.post(urlBuilder.applications.approve(application._id), {
          leaseStartDate: new Date(reviewForm.leaseStartDate).toISOString(),
          leaseEndDate: new Date(reviewForm.leaseEndDate).toISOString(),
          moveInDate: new Date(reviewForm.moveInDate).toISOString(),
          reviewNote: reviewForm.reviewNote || undefined,
        });
      } else {
        await api.post(urlBuilder.applications.reject(application._id), {
          reviewNote: reviewForm.reviewNote || undefined,
        });
      }
      setReviewing(null);
      await fetchApplications();
    } catch (err) {
      setReviewError(getErrorMessage(err, `Failed to ${action} application`));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-2">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.label}
              onClick={() => setStatus(filter.value)}
              className={`px-3 py-1 rounded text-sm transition-colors ${
                status === filter.value ? 'bg-yellow-400 text-black font-medium' : 'bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {loading ? (
        <p className="text-gray-400 py-8 text-center">Loading applications...</p>
      ) : applications.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">No applications found.</p>
      ) : (
        <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-3 px-4 w-8"></th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Applicant</th>
                {!propertyId && <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Property</th>}
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Unit</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Applied</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Desired Move-in</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                {canReview && <th className="py-3 px-4"></th>}
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => {
                const expanded = expandedId === application._id;
                const { profile } = application;
                return (
                  <Fragment key={application._id}>
                    <tr className="border-b border-white/10">
                      <td className="py-3 px-4">
                        <button
                          onClick={() => setExpandedId(expanded ? null : application._id)}
                          className="text-gray-400 hover:text-white"
                          aria-label={expanded ? 'Hide details' : 'Show details'}
                        >
                          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-white">
                          {profile.firstName} {profile.lastName}
                        </p>
                        <p className="text-gray-400 text-sm">{profile.email}</p>
                      </td>
                      {!propertyId && <td className="py-3 px-4 text-gray-300">{application.property?.title}</td>}
                      <td className="py-3 px-4 text-gray-300">{application.unit?.name}</td>
                      <td className="py-3 px-4 text-gray-300">{formatDate(application.createdAt)}</td>
                      <td className="py-3 px-4 text-gray-300">
                        {application.desiredMoveInDate ? formatDate(application.desiredMoveInDate) : '—'}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={application.status} />
                      </td>
                      {canReview && (
                        <td className="py-3 px-4">
                          {application.status === 'pending' && (
                            <div className="flex justify-end gap-2">
                              <Button size="sm" onClick={() => openReview(application, 'approve')}>
                                Approve
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => openReview(application, 'reject')}>
                                Reject
                              </Button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                    {expanded && (
                      <tr className="border-b border-white/10 bg-white/5">
                        <td></td>
                        <td colSpan={7} className="py-4 px-4 text-sm">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-gray-300">
                            <p><span className="text-gray-400">Phone:</span> {profile.phone}</p>
                            <p><span className="text-gray-400">Date of birth:</span> {formatDate(profile.dateOfBirth)}</p>
                            <p className="capitalize"><span className="text-gray-400">Gender:</span> {profile.gender}</p>
                            <p><span className="text-gray-400">Nationality:</span> {profile.nationality}</p>
                            <p>
                              <span className="text-gray-400">Address:</span> {profile.residentialAddress?.lga},{' '}
                              {profile.residentialAddress?.state}
                            </p>
                            <p>
                              <span className="text-gray-400">Emergency contact:</span>{' '}
                              {profile.emergencyContact?.firstName} {profile.emergencyContact?.lastName} (
                              {profile.emergencyContact?.relationship}) · {profile.emergencyContact?.phone}
                            </p>
                            {profile.guarantor?.firstName && (
                              <p>
                                <span className="text-gray-400">Guarantor:</span> {profile.guarantor.firstName}{' '}
                                {profile.guarantor.lastName} · {profile.guarantor.phone}
                              </p>
                            )}
                            {application.message && (
                              <p className="md:col-span-3">
                                <span className="text-gray-400">Message:</span> {application.message}
                              </p>
                            )}
                            {application.reviewNote && (
                              <p className="md:col-span-3">
                                <span className="text-gray-400">Review note:</span> {application.reviewNote}
                              </p>
                            )}
                          </div>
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

      <Dialog open={!!reviewing} onOpenChange={(open) => !open && setReviewing(null)}>
        <DialogContent className="bg-black border border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>{reviewing?.action === 'approve' ? 'Approve Application' : 'Reject Application'}</DialogTitle>
            <DialogDescription className="text-gray-400">
              {reviewing?.application.profile.firstName} {reviewing?.application.profile.lastName} —{' '}
              {reviewing?.application.unit?.name}
              {reviewing?.action === 'approve' &&
                '. Approving creates the tenancy and declines other pending applications for this unit.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {reviewing?.action === 'approve' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(
                  [
                    ['leaseStartDate', 'Lease Start'],
                    ['leaseEndDate', 'Lease End'],
                    ['moveInDate', 'Move-in'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-white mb-1">{label} *</label>
                    <input
                      type="date"
                      value={reviewForm[field]}
                      onChange={(e) => setReviewForm((prev) => ({ ...prev, [field]: e.target.value }))}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-white mb-1">Note (optional)</label>
              <textarea
                value={reviewForm.reviewNote}
                onChange={(e) => setReviewForm((prev) => ({ ...prev, reviewNote: e.target.value }))}
                rows={3}
                maxLength={1000}
                className={inputClass}
              />
            </div>
            {reviewError && <p className="text-sm text-red-500">{reviewError}</p>}
          </div>

          <DialogFooter className="gap-4">
            <Button variant="outline" onClick={() => setReviewing(null)} disabled={submitting}>
              Cancel
            </Button>
            <Button
              variant={reviewing?.action === 'reject' ? 'destructive' : 'default'}
              onClick={handleReview}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : reviewing?.action === 'approve' ? 'Approve' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
