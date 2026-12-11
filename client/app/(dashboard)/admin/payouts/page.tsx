'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKobo } from '@/lib/format';
import { Payout, getNetAmount } from '@/types/payment';
import StatusBadge from '@/components/status-badge';
import FilterChips from '@/components/filter-chips';
import MarkPaidDialog from '@/components/mark-paid-dialog';
import { Button } from '@/components/ui/button';

const STATUS_FILTERS = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: '', label: 'All' },
];

/** Rent owed to landlords. Admins send it outside the app, then mark it paid here. */
export default function AdminPayoutsPage() {
  const [status, setStatus] = useState('pending');
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [marking, setMarking] = useState<Payout | null>(null);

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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on filter change
    fetchPayouts();
  }, [fetchPayouts]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Landlord Payouts</h1>
        <p className="text-gray-400 mt-1">
          Full period rent owed to landlords, minus any repair costs they pay. Send the transfer, then record it here.
        </p>
      </div>

      <FilterChips options={STATUS_FILTERS} value={status} onChange={setStatus} />

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {loading ? (
        <p className="text-gray-400 py-8 text-center">Loading payouts...</p>
      ) : payouts.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">No payouts found.</p>
      ) : (
        <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full stack-sm">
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
                    <Link
                      href={`/statement?landlordId=${payout.landlord?._id}`}
                      className="text-white hover:text-yellow-400"
                      title="Landlord statement"
                    >
                      {payout.landlord?.firstName} {payout.landlord?.lastName}
                    </Link>
                    <p className="text-gray-400 text-sm">{payout.landlord?.email}</p>
                  </td>
                  <td data-label="Property / Unit" className="py-3 px-4 text-gray-300">
                    {payout.property?.title} — {payout.unit?.name}
                  </td>
                  <td data-label="Tenant" className="py-3 px-4 text-gray-300">
                    {payout.tenant?.firstName} {payout.tenant?.lastName}
                  </td>
                  <td data-label="Period" className="py-3 px-4 text-gray-300 text-sm">
                    {formatDate(payout.periodStart)} – {formatDate(payout.periodEnd)}
                  </td>
                  <td data-label="Amount" className="py-3 px-4">
                    <p className="text-white">{formatKobo(getNetAmount(payout))}</p>
                    {payout.deductions.length > 0 && (
                      <div className="text-xs text-gray-500 mt-1">
                        <p>Rent {formatKobo(payout.amount)}</p>
                        {payout.deductions.map((deduction) => (
                          <p key={deduction.expense}>
                            − {formatKobo(deduction.amount)} {deduction.description}
                          </p>
                        ))}
                      </div>
                    )}
                  </td>
                  <td data-label="Status" className="py-3 px-4">
                    <StatusBadge status={payout.status} />
                  </td>
                  <td data-label="Reference" className="py-3 px-4 text-gray-400 text-sm">
                    {payout.reference ? `${payout.reference} · ${formatDate(payout.paidAt!)}` : '—'}
                  </td>
                  <td className="py-3 px-4 text-right max-lg:text-left">
                    {payout.status === 'pending' && (
                      <Button size="sm" onClick={() => setMarking(payout)}>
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

      <MarkPaidDialog
        open={!!marking}
        title="Mark Payout as Paid"
        description={
          marking
            ? `${formatKobo(getNetAmount(marking))} to ${marking.landlord?.firstName} ${marking.landlord?.lastName}` +
              (marking.deductions.length > 0 ? ' (rent minus deductions)' : '')
            : ''
        }
        onClose={() => setMarking(null)}
        onSubmit={async (input) => {
          await api.post(urlBuilder.payouts.markPaid(marking!._id), input);
          await fetchPayouts();
        }}
      />
    </div>
  );
}
