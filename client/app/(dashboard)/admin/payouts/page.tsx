'use client';

import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKobo } from '@/lib/format';
import { Payout } from '@/types/payment';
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

const STATUS_FILTERS = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: '', label: 'All' },
];

const inputClass =
  'w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400';

/** Rent owed to landlords. Admins send it outside the app, then mark it paid here. */
export default function AdminPayoutsPage() {
  const { user, loading: authLoading } = useAuth();
  const [status, setStatus] = useState('pending');
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [marking, setMarking] = useState<Payout | null>(null);
  const [form, setForm] = useState({ reference: '', note: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPayouts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get<{ data: { data: Payout[] } }>(urlBuilder.payouts.list({ status, limit: 100 }));
      setPayouts(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load payouts'));
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on filter change
    fetchPayouts();
  }, [fetchPayouts, user?.role]);

  const openMarkPaid = (payout: Payout) => {
    setMarking(payout);
    setForm({ reference: '', note: '' });
    setFormError('');
  };

  const handleMarkPaid = async () => {
    if (!marking) return;
    if (!form.reference.trim()) {
      setFormError('Enter the transfer reference');
      return;
    }
    setSubmitting(true);
    try {
      await api.post(urlBuilder.payouts.markPaid(marking._id), {
        reference: form.reference.trim(),
        note: form.note || undefined,
      });
      setMarking(null);
      await fetchPayouts();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Failed to mark payout as paid'));
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) return null;

  if (user?.role !== 'admin') {
    return <p className="p-8 text-gray-400">You do not have access to this page.</p>;
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Landlord Payouts</h1>
        <p className="text-gray-400 mt-1">
          Full period rent owed to landlords. Send the transfer, then record it here.
        </p>
      </div>

      <div className="flex gap-2 mb-4">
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

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {loading ? (
        <p className="text-gray-400 py-8 text-center">Loading payouts...</p>
      ) : payouts.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">No payouts found.</p>
      ) : (
        <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                {['Landlord', 'Property / Unit', 'Tenant', 'Period', 'Amount', 'Status', 'Reference', ''].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payouts.map((payout) => (
                <tr key={payout._id} className="border-b border-white/10 last:border-b-0">
                  <td className="py-3 px-4">
                    <p className="text-white">
                      {payout.landlord?.firstName} {payout.landlord?.lastName}
                    </p>
                    <p className="text-gray-400 text-sm">{payout.landlord?.email}</p>
                  </td>
                  <td className="py-3 px-4 text-gray-300">
                    {payout.property?.title} — {payout.unit?.name}
                  </td>
                  <td className="py-3 px-4 text-gray-300">
                    {payout.tenant?.firstName} {payout.tenant?.lastName}
                  </td>
                  <td className="py-3 px-4 text-gray-300 text-sm">
                    {formatDate(payout.periodStart)} – {formatDate(payout.periodEnd)}
                  </td>
                  <td className="py-3 px-4 text-white">{formatKobo(payout.amount)}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={payout.status} />
                  </td>
                  <td className="py-3 px-4 text-gray-400 text-sm">
                    {payout.reference ? `${payout.reference} · ${formatDate(payout.paidAt!)}` : '—'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {payout.status === 'pending' && (
                      <Button size="sm" onClick={() => openMarkPaid(payout)}>
                        Mark paid
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!marking} onOpenChange={(open) => !open && setMarking(null)}>
        <DialogContent className="bg-black border border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Mark Payout as Paid</DialogTitle>
            <DialogDescription className="text-gray-400">
              {marking && `${formatKobo(marking.amount)} to ${marking.landlord?.firstName} ${marking.landlord?.lastName}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">Transfer reference *</label>
              <input
                value={form.reference}
                onChange={(e) => setForm((prev) => ({ ...prev, reference: e.target.value }))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-1">Note (optional)</label>
              <textarea
                value={form.note}
                onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
                rows={3}
                maxLength={1000}
                className={inputClass}
              />
            </div>
            {formError && <p className="text-sm text-red-500">{formError}</p>}
          </div>
          <DialogFooter className="gap-4">
            <Button variant="outline" onClick={() => setMarking(null)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleMarkPaid} disabled={submitting}>
              {submitting ? 'Saving...' : 'Mark paid'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
