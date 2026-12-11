'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKobo, formatKoboCompact, formatLocation } from '@/lib/format';
import { AdminOverview as Overview, OverdueInstallment } from '@/types/dashboard';
import StatTile from '@/components/stat-tile';
import Meter from '@/components/meter';

/** PropEase admin home: work queues, money in/out, occupancy, overdue rent and new properties. */
export default function AdminOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [overdue, setOverdue] = useState<OverdueInstallment[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ data: { overview: Overview } }>(urlBuilder.dashboard.admin())
      .then((response) => setOverview(response.data.overview))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load overview')));
    api
      .get<{ data: { installments: OverdueInstallment[] } }>(urlBuilder.dashboard.overdue())
      .then((response) => setOverdue(response.data.installments))
      .catch(() => setOverdue([]));
  }, []);

  if (error) return <p className="text-red-500">{error}</p>;
  if (!overview) return <p className="text-gray-400">Loading overview...</p>;

  const { queues, finances } = overview;

  return (
    <div className="space-y-8 mb-10">
      <section>
        <h2 className="font-bold text-xl text-white mb-4">Needs attention</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatTile label="Pending applications" value={queues.pendingApplications} href="/admin/applications" />
          <StatTile label="Screenings in progress" value={queues.screeningsInProgress} href="/admin/screenings" />
          <StatTile label="Open service requests" value={queues.openServiceRequests} href="/admin/service-requests" />
          <StatTile
            label="Inspections to schedule"
            value={queues.inspectionsToSchedule}
            hint={`${queues.inspectionsScheduled} scheduled`}
            href="/admin/inspections"
          />
          <StatTile label="Tenants without accounts" value={queues.tenantsWithoutAccounts} href="/tenants" />
          <StatTile label="New properties" value={queues.newProperties} hint="Last 30 days" />
        </div>
      </section>

      <section>
        <h2 className="font-bold text-xl text-white mb-4">Money</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatTile
            label="Collected this month"
            value={formatKoboCompact(finances.collectedThisMonth)}
            hint={`${formatKoboCompact(finances.collected)} all time`}
          />
          <StatTile
            label="Overdue rent"
            value={formatKoboCompact(finances.overdueRent)}
            hint={`${finances.overdueInstallments} installment${finances.overdueInstallments === 1 ? '' : 's'}`}
          />
          <StatTile
            label="Owed to landlords"
            value={formatKoboCompact(finances.owedToLandlords)}
            hint={`${formatKoboCompact(finances.paidToLandlords)} paid`}
            href="/admin/payouts"
          />
          <StatTile
            label="Owed to vendors"
            value={formatKoboCompact(finances.owedToVendors)}
            hint={`${formatKoboCompact(finances.paidToVendors)} paid`}
            href="/admin/vendors"
          />
          <StatTile
            label="Net cash position"
            value={formatKoboCompact(finances.collected - finances.paidToLandlords - finances.paidToVendors)}
            hint="Collected − paid out"
          />
          <Meter label="Occupied units" value={overview.units.occupied} max={overview.units.total} />
        </div>
      </section>

      <section>
        <h2 className="font-bold text-xl text-white mb-4">Overdue rent</h2>
        {overdue.length === 0 ? (
          <p className="text-gray-400 text-sm">Nothing overdue.</p>
        ) : (
          <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
            <table className="w-full stack-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {['Tenant', 'Property / Unit', 'For', 'Due', 'Amount'].map((h) => (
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
                {overdue.map((item) => (
                  <tr key={`${item.invoice}-${item.sequence}`} className="border-b border-white/10 last:border-b-0">
                    <td className="py-3 px-4">
                      <p className="text-white">
                        {item.tenant?.firstName} {item.tenant?.lastName}
                      </p>
                      <p className="text-gray-400 text-sm">{item.tenant?.phone}</p>
                    </td>
                    <td data-label="Property / Unit" className="py-3 px-4 text-gray-300">
                      <Link href={`/properties/${item.property?._id}`} className="hover:text-yellow-400">
                        {item.property?.title}
                      </Link>{' '}
                      — {item.unit?.name}
                    </td>
                    <td data-label="For" className="py-3 px-4 text-gray-300 text-sm">
                      {item.type === 'charge' ? item.description : `Rent installment ${item.sequence}`}
                    </td>
                    <td data-label="Due" className="py-3 px-4 text-gray-300 text-sm">{formatDate(item.dueDate)}</td>
                    <td data-label="Amount" className="py-3 px-4 text-right max-lg:text-left text-white tabular-nums">{formatKobo(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="font-bold text-xl text-white mb-4">Newest properties</h2>
        <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
          <table className="w-full stack-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['Property', 'Landlord', 'Location', 'Units', 'Added'].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {overview.recentProperties.map((property) => (
                <tr key={property._id} className="border-b border-white/10 last:border-b-0">
                  <td className="py-3 px-4">
                    <Link href={`/properties/${property._id}`} className="text-white hover:text-yellow-400">
                      {property.title}
                    </Link>
                    {property.usage && <span className="block text-xs text-gray-500 capitalize">{property.usage}</span>}
                  </td>
                  <td data-label="Landlord" className="py-3 px-4 text-gray-300 text-sm">
                    {property.owner?.firstName} {property.owner?.lastName}
                    <span className="block text-xs text-gray-500">{property.owner?.email}</span>
                  </td>
                  <td data-label="Location" className="py-3 px-4 text-gray-300 text-sm">
                    {formatLocation(property.lga, property.state)}
                  </td>
                  <td data-label="Units" className="py-3 px-4 text-gray-300">{property.totalUnits ?? '—'}</td>
                  <td data-label="Added" className="py-3 px-4 text-gray-300 text-sm">{formatDate(property.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
