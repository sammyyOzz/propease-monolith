'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, DoorOpen, ImageOff, Layers } from 'lucide-react';
import api from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { useAuth } from '@/lib/auth';
import { formatNaira } from '@/lib/format';
import { Unit } from '@/types/unit';
import MediaThumb from './media-thumb';
import MediaLightbox from './media-lightbox';
import { MediaPreview, previewFromMedia } from './media-picker';

/**
 * A listing's vacant units. Each unit's photos and videos sit in a collapsible
 * section; tapping one opens the full-screen viewer.
 */
export default function AvailableUnits({
  propertyId,
  ownerId,
  onLoaded,
}: {
  propertyId: string;
  ownerId?: string;
  /** Reports how many units are available (for the summary card) */
  onLoaded?: (count: number) => void;
}) {
  const { user } = useAuth();
  const [units, setUnits] = useState<Unit[] | null>(null);
  const [openUnitId, setOpenUnitId] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ title: string; items: MediaPreview[]; index: number } | null>(null);

  useEffect(() => {
    api
      .get<{ data: { units: Unit[] } }>(urlBuilder.units.available({ propertyId }))
      .then((response) => setUnits(response.data.units))
      .catch(() => setUnits([]));
  }, [propertyId]);

  useEffect(() => {
    if (units) onLoaded?.(units.length);
  }, [units, onLoaded]);

  const isOwner = !!user && user._id === ownerId;

  return (
    <section id="units" className="scroll-mt-24">
      <h2 className="text-2xl font-semibold">
        Available units
        {units && <span className="ml-2 text-base font-normal text-gray-400">({units.length})</span>}
      </h2>

      {!units ? (
        <div className="mt-6 space-y-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
      ) : units.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-white/15 px-6 py-10 text-center text-gray-400">
          No units are available right now.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {units.map((unit) => {
            const media = (unit.media ?? []).map(previewFromMedia);
            const open = openUnitId === unit._id;
            const applyPath = `/apply/${propertyId}/${unit._id}`;
            const panelId = `unit-media-${unit._id}`;

            return (
              <li key={unit._id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="flex items-center gap-2 text-lg font-semibold">
                      <DoorOpen size={18} className="shrink-0 text-yellow-400" />
                      {unit.name}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-400">
                      {unit.floor && (
                        <span className="flex items-center gap-1">
                          <Layers size={14} />
                          {unit.floor}
                        </span>
                      )}
                      {!!unit.annualServiceCharge && <span>+ {formatNaira(unit.annualServiceCharge)} service charge / year</span>}
                    </div>
                    {unit.description && <p className="mt-2 text-sm text-gray-300">{unit.description}</p>}
                  </div>

                  <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                    {!!unit.effectiveAnnualRent && (
                      <p className="text-xl font-semibold text-yellow-400">
                        {formatNaira(unit.effectiveAnnualRent)}
                        <span className="ml-1 text-sm font-normal text-gray-400">/ year</span>
                      </p>
                    )}
                    {!isOwner && (
                      <Link
                        href={user ? applyPath : `/auth/login?next=${encodeURIComponent(applyPath)}`}
                        className="rounded-lg bg-yellow-400 px-5 py-2 text-sm font-semibold text-black transition-colors hover:bg-yellow-300"
                      >
                        Apply
                      </Link>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenUnitId(open ? null : unit._id)}
                  disabled={media.length === 0}
                  aria-expanded={open}
                  aria-controls={panelId}
                  className="flex w-full items-center justify-between border-t border-white/10 px-5 py-3 text-sm text-gray-300 transition-colors enabled:hover:bg-white/[0.04] disabled:cursor-default disabled:text-gray-500"
                >
                  {media.length === 0 ? (
                    <span className="flex items-center gap-2">
                      <ImageOff size={15} />
                      No photos or videos yet
                    </span>
                  ) : (
                    <>
                      <span>Photos &amp; videos ({media.length})</span>
                      <ChevronDown size={18} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                    </>
                  )}
                </button>

                {open && (
                  <div id={panelId} className="grid grid-cols-2 gap-2 border-t border-white/10 p-4 sm:grid-cols-3 xl:grid-cols-4">
                    {media.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setViewer({ title: unit.name, items: media, index })}
                        className="group relative aspect-[4/3] overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-yellow-400"
                        aria-label={`Open ${item.kind === 'video' ? 'video' : 'photo'} ${index + 1} of ${unit.name}`}
                      >
                        <MediaThumb
                          item={item}
                          alt={`${unit.name} — ${index + 1}`}
                          sizes="(min-width: 1280px) 15vw, (min-width: 640px) 30vw, 50vw"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {viewer && (
        <MediaLightbox
          items={viewer.items}
          startIndex={viewer.index}
          title={viewer.title}
          onClose={() => setViewer(null)}
        />
      )}
    </section>
  );
}
