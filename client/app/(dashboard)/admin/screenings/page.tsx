'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate } from '@/lib/format';
import { Screening, ScreeningStatus } from '@/types/screening';
import StatusBadge from '@/components/status-badge';
import FilterChips from '@/components/filter-chips';

const STATUS_FILTERS: { value: ScreeningStatus | ''; label: string }[] = [
  { value: 'in_progress', label: 'In progress' },
  { value: 'passed', label: 'Passed' },
  { value: 'failed', label: 'Failed' },
  { value: '', label: 'All' },
];

/** All screenings. Start new ones from an application ("Screen") or the Tenants page. */
export default function AdminScreeningsPage() {
  const [status, setStatus] = useState<ScreeningStatus | ''>('in_progress');
  const [screenings, setScreenings] = useState<Screening[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ data: { data: Screening[] } }>(urlBuilder.screenings.list({ status: status || undefined, limit: 100 }))
      .then((response) => setScreenings(response.data.data))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load screenings')));
  }, [status]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Screenings</h1>
        <p className="text-gray-400 mt-1">
          Background checks on applicants and tenants. Start one with &quot;Screen&quot; on an application or the shield
          icon on the Tenants page.
        </p>
      </div>

      <FilterChips options={STATUS_FILTERS} value={status} onChange={setStatus} />

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {screenings.length === 0 ? (
        <p className="text-gray-400 py-8 text-center">No screenings found.</p>
      ) : (
        <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full stack-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['Person', 'Property', 'Type', 'Identity', 'Status', 'Started'].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {screenings.map((screening) => {
                const latestIdentity = screening.identityChecks.at(-1);
                return (
                  <tr key={screening._id} className="border-b border-white/10 last:border-b-0 hover:bg-white/5">
                    <td className="py-3 px-4">
                      <Link href={`/screenings/${screening._id}`} className="text-white hover:text-yellow-400">
                        {screening.subject.firstName} {screening.subject.lastName}
                      </Link>
                      <p className="text-gray-400 text-sm">{screening.subject.email}</p>
                    </td>
                    <td data-label="Property" className="py-3 px-4 text-gray-300">{screening.property?.title}</td>
                    <td data-label="Type" className="py-3 px-4 text-gray-300">{screening.application ? 'Applicant' : 'Tenant'}</td>
                    <td data-label="Identity" className="py-3 px-4">
                      {latestIdentity ? <StatusBadge status={latestIdentity.status} /> : <span className="text-gray-500">Not run</span>}
                    </td>
                    <td data-label="Status" className="py-3 px-4">
                      <StatusBadge status={screening.status} />
                    </td>
                    <td data-label="Started" className="py-3 px-4 text-gray-300">{formatDate(screening.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
