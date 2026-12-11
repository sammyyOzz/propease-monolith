'use client';

import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKobo } from '@/lib/format';
import { Expense } from '@/types/service-request';

const BEARER_LABELS: Record<Expense['bearer'], string> = {
  landlord: 'Landlord',
  tenant: 'Tenant',
  propease: 'PropEase',
};

const DEDUCTION_LABELS: Record<Expense['deductionStatus'], string> = {
  not_applicable: '',
  pending: 'Waiting for next payout',
  deducted: 'Taken off payout',
};

/** Costs recorded against a property (e.g. completed repairs). */
export default function ExpensesTable({ propertyId, refreshKey = 0 }: { propertyId: string; refreshKey?: number }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ data: { data: Expense[] } }>(urlBuilder.expenses.list({ propertyId, limit: 100 }))
      .then((response) => setExpenses(response.data.data))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load expenses')));
  }, [propertyId, refreshKey]);

  if (error) return <p className="text-red-500">{error}</p>;
  if (expenses.length === 0) return <p className="text-gray-400 text-sm">No expenses recorded yet.</p>;

  return (
    <div className="border border-white/10 rounded-lg overflow-x-auto">
      <table className="w-full stack-sm">
        <thead>
          <tr className="border-b border-white/10">
            {['Date', 'Description', 'Unit', 'Vendor', 'Amount', 'Paid by'].map((heading) => (
              <th key={heading} className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => (
            <tr key={expense._id} className="border-b border-white/10 last:border-b-0">
              <td data-label="Date" className="py-3 px-4 text-gray-300">{formatDate(expense.date)}</td>
              <td className="py-3 px-4 text-white">
                {expense.description}
                <span className="block text-xs text-gray-500 capitalize">{expense.category}</span>
              </td>
              <td data-label="Unit" className="py-3 px-4 text-gray-300">{expense.unit?.name ?? 'Whole property'}</td>
              <td data-label="Vendor" className="py-3 px-4 text-gray-300">{expense.vendor?.name ?? '—'}</td>
              <td data-label="Amount" className="py-3 px-4 text-white">{formatKobo(expense.amount)}</td>
              <td data-label="Paid by" className="py-3 px-4 text-gray-300">
                {BEARER_LABELS[expense.bearer]}
                {DEDUCTION_LABELS[expense.deductionStatus] && (
                  <span className="block text-xs text-gray-500">{DEDUCTION_LABELS[expense.deductionStatus]}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
