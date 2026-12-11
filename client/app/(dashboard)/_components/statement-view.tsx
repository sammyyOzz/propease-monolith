'use client';

import { useCallback, useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKobo } from '@/lib/format';
import { Statement } from '@/types/dashboard';
import StatusBadge from '@/components/status-badge';
import { Button } from '@/components/ui/button';

const inputClass =
  'px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 print:hidden';

/**
 * Income & expenditure statement: rent owed per period (income) and costs the
 * landlord pays (expenditure). For one property, a landlord (admins), or all
 * of the viewer's own properties when neither is given.
 */
export default function StatementView({ propertyId, landlordId }: { propertyId?: string; landlordId?: string }) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [statement, setStatement] = useState<Statement | null>(null);
  const [error, setError] = useState('');

  const fetchStatement = useCallback(async () => {
    try {
      const response = await api.get<{ data: { statement: Statement } }>(
        urlBuilder.dashboard.statement({ propertyId, landlordId, from: from || undefined, to: to || undefined })
      );
      setStatement(response.data.statement);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load statement'));
    }
  }, [propertyId, landlordId, from, to]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch when the range changes
    fetchStatement();
  }, [fetchStatement]);

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1 print:hidden">From</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1 print:hidden">To</label>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} />
        </div>
        <p className="hidden print:block text-sm text-gray-600">
          {from || to ? `Period: ${from ? formatDate(from) : 'start'} – ${to ? formatDate(to) : 'today'}` : 'All periods'}
        </p>
        <Button variant="outline" className="ml-auto print:hidden" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-1" />
          Print / Save PDF
        </Button>
      </div>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {statement && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            {[
              ['Income', statement.totals.income],
              ['Expenditure', statement.totals.expenditure],
              ['Net', statement.totals.net],
            ].map(([label, amount]) => (
              <div key={label} className="border border-white/10 rounded-lg p-4">
                <p className="text-sm text-gray-400">{label}</p>
                <p className="text-xl font-semibold text-white mt-1">{formatKobo(amount as number)}</p>
              </div>
            ))}
          </div>

          {statement.lines.length === 0 ? (
            <p className="text-gray-400 text-sm">Nothing in this period.</p>
          ) : (
            <div className="border border-white/10 rounded-lg overflow-x-auto">
              <table className="w-full stack-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    {['Date', 'Description', 'Property', 'Income', 'Expenditure'].map((h) => (
                      <th
                        key={h}
                        className={`py-3 px-4 text-sm font-medium text-gray-400 ${
                          h === 'Income' || h === 'Expenditure' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {statement.lines.map((line, index) => (
                    <tr key={index} className="border-b border-white/10 last:border-b-0">
                      <td data-label="Date" className="py-3 px-4 text-gray-300 text-sm whitespace-nowrap">{formatDate(line.date)}</td>
                      <td data-label="Description" className="py-3 px-4 text-white text-sm">
                        {line.description}
                        {line.payoutStatus && (
                          <span className="ml-2 print:hidden">
                            <StatusBadge status={line.payoutStatus === 'paid' ? 'paid out' : 'pending'} />
                          </span>
                        )}
                      </td>
                      <td data-label="Property" className="py-3 px-4 text-gray-300 text-sm">{line.property}</td>
                      <td data-label="Income" className="py-3 px-4 text-right max-lg:text-left text-white text-sm tabular-nums">
                        {line.kind === 'income' ? formatKobo(line.amount) : ''}
                      </td>
                      <td data-label="Expenditure" className="py-3 px-4 text-right max-lg:text-left text-white text-sm tabular-nums">
                        {line.kind === 'expense' ? formatKobo(line.amount) : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
