'use client';

import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKobo } from '@/lib/format';
import { PaymentReceipt } from '@/types/dashboard';

/** Receipts for a tenancy: every successful payment with its Paystack reference. */
export default function PaymentHistory({ tenancyId }: { tenancyId: string }) {
  const [payments, setPayments] = useState<PaymentReceipt[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ data: { payments: PaymentReceipt[] } }>(urlBuilder.payments.history({ tenancyId }))
      .then((response) => setPayments(response.data.payments))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load payments')));
  }, [tenancyId]);

  return (
    <div className="bg-black rounded-lg border border-white/10 p-6 mt-6">
      <h2 className="text-lg font-semibold text-white mb-4">Payment history</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      {payments.length === 0 ? (
        <p className="text-gray-400 text-sm">No payments yet.</p>
      ) : (
        <div className="border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full stack-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['Date', 'For', 'Reference', 'Amount'].map((h) => (
                  <th
                    key={h}
                    className={`py-3 px-4 text-sm font-medium text-gray-400 ${h === 'Amount' ? 'text-right' : 'text-left'}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.reference} className="border-b border-white/10 last:border-b-0">
                  <td data-label="Date" className="py-3 px-4 text-gray-300 text-sm">{formatDate(payment.paidAt)}</td>
                  <td data-label="For" className="py-3 px-4 text-white text-sm">
                    {payment.description}
                    {payment.channel && <span className="block text-xs text-gray-500 capitalize">{payment.channel}</span>}
                  </td>
                  <td data-label="Reference" className="py-3 px-4 text-gray-400 text-xs font-mono">{payment.reference}</td>
                  <td data-label="Amount" className="py-3 px-4 text-right max-lg:text-left text-white tabular-nums">{formatKobo(payment.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
