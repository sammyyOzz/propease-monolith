'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { useAuth } from '@/lib/auth';
import { formatNaira } from '@/lib/format';
import { Unit } from '@/types/unit';
import MediaGallery from './media-gallery';
import { previewFromMedia } from './media-picker';

/** Public list of a property's vacant units, each with its media and an Apply action. */
export default function AvailableUnits({ propertyId, ownerId }: { propertyId: string; ownerId?: string }) {
  const { user } = useAuth();
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{ data: { units: Unit[] } }>(urlBuilder.units.available({ propertyId }))
      .then((response) => setUnits(response.data.units))
      .catch(() => setUnits([]))
      .finally(() => setLoading(false));
  }, [propertyId]);

  if (loading) return null;

  const isOwner = !!user && user._id === ownerId;

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold text-white mb-4">Available Units</h2>

      {units.length === 0 ? (
        <p className="text-gray-400">No units are available right now.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {units.map((unit) => {
            const applyPath = `/apply/${propertyId}/${unit._id}`;
            return (
              <div key={unit._id} className="bg-white/5 border border-white/10 rounded-lg p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-white">{unit.name}</h3>
                    {unit.floor && <p className="text-sm text-gray-400">{unit.floor}</p>}
                    {unit.annualRent && (
                      <p className="text-yellow-400 font-semibold mt-1">{formatNaira(unit.annualRent)} / year</p>
                    )}
                    {!!unit.annualServiceCharge && (
                      <p className="text-gray-400 text-sm">+ {formatNaira(unit.annualServiceCharge)} service charge / year</p>
                    )}
                  </div>
                  {!isOwner && (
                    <Link
                      href={user ? applyPath : `/auth/login?next=${encodeURIComponent(applyPath)}`}
                      className="px-4 py-2 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition-colors"
                    >
                      Apply
                    </Link>
                  )}
                </div>
                {unit.description && <p className="text-gray-300 mt-3">{unit.description}</p>}
                <MediaGallery items={(unit.media ?? []).map(previewFromMedia)} />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
