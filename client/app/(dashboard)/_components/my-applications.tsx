'use client';

import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate } from '@/lib/format';
import { Application } from '@/types/application';
import StatusBadge from '@/components/status-badge';

/** The user's own rental applications, with withdraw for pending ones. */
export default function MyApplications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [error, setError] = useState('');

  const fetchApplications = useCallback(async () => {
    try {
      const response = await api.get<{ data: { data: Application[] } }>(
        urlBuilder.applications.mine({ limit: 50 })
      );
      setApplications(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load applications'));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    fetchApplications();
  }, [fetchApplications]);

  const handleWithdraw = async (id: string) => {
    try {
      await api.post(urlBuilder.applications.withdraw(id), {});
      await fetchApplications();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to withdraw application'));
    }
  };

  if (applications.length === 0 && !error) return null;

  return (
    <section className="mt-10">
      <h2 className="font-bold text-xl mb-4 text-white">My Applications</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
        <table className="w-full stack-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Property</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Unit</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Applied</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Note</th>
              <th className="py-3 px-4"></th>
            </tr>
          </thead>
          <tbody>
            {applications.map((application) => (
              <tr key={application._id} className="border-b border-white/10 last:border-b-0">
                <td className="py-3 px-4 text-white">{application.property?.title}</td>
                <td data-label="Unit" className="py-3 px-4 text-gray-300">{application.unit?.name}</td>
                <td data-label="Applied" className="py-3 px-4 text-gray-300">{formatDate(application.createdAt)}</td>
                <td data-label="Status" className="py-3 px-4">
                  <StatusBadge status={application.status} />
                </td>
                <td data-label="Note" className="py-3 px-4 text-gray-400 text-sm">{application.reviewNote || '—'}</td>
                <td className="py-3 px-4 text-right max-lg:text-left">
                  {application.status === 'pending' && (
                    <button
                      onClick={() => handleWithdraw(application._id)}
                      className="text-sm text-red-400 hover:text-red-300"
                    >
                      Withdraw
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
