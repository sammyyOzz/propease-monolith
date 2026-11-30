'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { KeyRound } from 'lucide-react';
import api from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate } from '@/lib/format';
import { Tenancy } from '@/types/tenancy';

/** Units the user rents. Each links to the tenant sub-dashboard. */
export default function MyRentals() {
  const [tenancies, setTenancies] = useState<Tenancy[]>([]);

  useEffect(() => {
    api
      .get<{ data: { tenancies: Tenancy[] } }>(urlBuilder.tenants.mine())
      .then((response) => setTenancies(response.data.tenancies))
      .catch(() => setTenancies([]));
  }, []);

  if (tenancies.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="font-bold text-xl mb-4 text-white">My Rentals</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tenancies.map((tenancy) => (
          <Link
            key={tenancy._id}
            href={`/rentals/${tenancy._id}`}
            className="bg-black border border-white/10 rounded-lg p-5 hover:border-yellow-400 transition-colors"
          >
            <div className="flex items-center gap-2 text-yellow-400 text-sm mb-2">
              <KeyRound size={16} />
              <span>Tenant</span>
            </div>
            <h3 className="text-white font-semibold">{tenancy.property?.title}</h3>
            <p className="text-gray-400 text-sm">{tenancy.unit?.name}</p>
            <p className="text-gray-500 text-xs mt-3">
              Lease: {formatDate(tenancy.leaseStartDate)} – {formatDate(tenancy.leaseEndDate)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
