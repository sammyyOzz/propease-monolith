'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKoboCompact } from '@/lib/format';
import { LandlordSummary as Summary } from '@/types/dashboard';
import StatTile from '@/components/stat-tile';
import Meter from '@/components/meter';
import StatusBadge from '@/components/status-badge';

/**
 * Landlord numbers for one property, or across all of theirs when no
 * `propertyId` is given (hidden if they own none).
 */
export default function LandlordSummary({ propertyId }: { propertyId?: string }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ data: { summary: Summary } }>(urlBuilder.dashboard.landlord(propertyId ? { propertyId } : undefined))
      .then((response) => setSummary(response.data.summary))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load summary')));
  }, [propertyId]);

  if (error) return <p className="text-red-500 mb-6">{error}</p>;
  if (!summary || (!propertyId && summary.properties === 0)) return null;

  const { rent } = summary;

  return (
    <section className="mb-8">
      {!propertyId && (
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-xl text-white">
            Your {summary.properties === 1 ? 'property' : `${summary.properties} properties`}
          </h2>
          <Link href="/statement" className="text-sm text-yellow-400 hover:text-yellow-300">
            Income & expenditure statement →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Meter label="Occupied units" value={summary.units.occupied} max={summary.units.total} />
        <StatTile label="Rent collected" value={formatKoboCompact(rent.paidOut)} hint="Paid out to you" />
        <StatTile
          label="Rent outstanding"
          value={formatKoboCompact(rent.pendingPayout)}
          hint={`${rent.pendingPayoutCount} payout${rent.pendingPayoutCount === 1 ? '' : 's'} pending`}
        />
        <StatTile label="Rent due to date" value={formatKoboCompact(rent.rentDue)} hint="All invoiced periods" />
        <StatTile label="Maintenance expenses" value={formatKoboCompact(summary.maintenanceExpenses)} hint="Costs you paid" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <div className="lg:col-span-2 bg-black border border-white/10 rounded-lg p-4">
          <p className="text-sm text-gray-400 mb-3">
            Latest inspection reports{summary.inspections.open > 0 && ` · ${summary.inspections.open} in progress`}
          </p>
          {summary.inspections.recent.length === 0 ? (
            <p className="text-sm text-gray-500">No completed inspections yet.</p>
          ) : (
            <ul className="space-y-2">
              {summary.inspections.recent.map((inspection) => (
                <li key={inspection._id} className="flex items-center justify-between gap-4 text-sm">
                  <span className="text-gray-300 truncate">
                    {formatDate(inspection.report.submittedAt)} · {inspection.property?.title}
                    {inspection.unit ? ` — ${inspection.unit.name}` : ''} · {inspection.report.summary}
                  </span>
                  <StatusBadge status={inspection.report.condition} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <StatTile label="Documents & agreements" value={summary.documents} />
      </div>
    </section>
  );
}
