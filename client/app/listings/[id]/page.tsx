'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Building2, Check, Home, Layers, Mail, MapPin, Maximize2, Tag } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatLabel, formatLocation, formatNaira } from '@/lib/format';
import { Property } from '@/types/property';
import { PROPERTY_TYPES, PROPERTY_USAGES } from '@/constants/property';
import Navbar from '@/components/navbar';
import AvailableUnits from '@/components/available-units';
import MediaThumb from '@/components/media-thumb';
import MediaLightbox from '@/components/media-lightbox';
import { previewFromUrl } from '@/components/media-picker';

interface Listing extends Property {
  owner: { _id: string; firstName: string; lastName: string; email: string };
}

const pagePadding = 'px-4 sm:px-6 lg:px-10 2xl:px-16';

/** Public page for one property: gallery, details, rent and its available units. */
export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [availableCount, setAvailableCount] = useState<number | null>(null);

  useEffect(() => {
    api
      .get<{ data: { property: Listing } }>(urlBuilder.properties.get(id))
      .then((response) => setProperty(response.data.property))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load property')))
      .finally(() => setLoading(false));
  }, [id]);

  const media = (property?.images ?? []).map(previewFromUrl);
  // Mosaic: one large tile plus up to four small ones
  const tiles = media.slice(0, 5);
  const hiddenCount = media.length - tiles.length;

  const facts = property
    ? [
        { icon: Home, label: 'Type', value: PROPERTY_TYPES.find((t) => t.value === property.propertyType)?.label ?? formatLabel(property.propertyType) },
        { icon: Tag, label: 'Usage', value: PROPERTY_USAGES.find((u) => u.value === property.usage)?.label ?? '—' },
        { icon: Maximize2, label: 'Size', value: property.size ? `${property.size} sqm` : '—' },
        { icon: Layers, label: 'Units', value: property.totalUnits ?? '—' },
      ]
    : [];

  return (
    <div className="min-h-screen bg-black bg-texture text-white">
      <Navbar />

      <main className={`pt-16 pb-20 ${pagePadding}`}>
        <Link
          href="/listings"
          className="mt-6 inline-flex items-center gap-2 text-sm text-gray-400 transition-colors hover:text-white"
        >
          <ArrowLeft size={16} />
          All listings
        </Link>

        {loading ? (
          <div className="mt-6 space-y-6">
            <div className="h-[320px] animate-pulse rounded-2xl bg-white/[0.04] md:h-[480px]" />
            <div className="h-8 w-1/3 animate-pulse rounded bg-white/[0.06]" />
          </div>
        ) : !property ? (
          <div className="flex flex-col items-center py-24 text-center">
            <Building2 size={48} strokeWidth={1.25} className="text-gray-600" />
            <p className="mt-4 text-lg">{error || 'Property not found.'}</p>
            <Link href="/listings" className="mt-4 text-yellow-400 hover:text-yellow-300">
              Back to listings
            </Link>
          </div>
        ) : (
          <>
            {/* Gallery */}
            <div className="mt-6">
              {media.length === 0 ? (
                <div className="flex h-[280px] items-center justify-center rounded-2xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] text-gray-600 md:h-[420px]">
                  <Building2 size={64} strokeWidth={1} />
                </div>
              ) : (
                <div
                  className={`grid h-[300px] gap-2 overflow-hidden rounded-2xl sm:h-[420px] xl:h-[540px] 2xl:h-[620px] ${
                    tiles.length === 1 ? 'grid-cols-1' : 'grid-cols-4 grid-rows-2'
                  }`}
                >
                  {tiles.map((item, index) => {
                    const isMain = index === 0;
                    const spans = isMain
                      ? tiles.length === 1
                        ? ''
                        : tiles.length === 2
                          ? 'col-span-4 row-span-1 sm:col-span-2 sm:row-span-2'
                          : 'col-span-4 row-span-2 md:col-span-2'
                      : tiles.length === 2
                        ? 'col-span-4 sm:col-span-2 sm:row-span-2'
                        : // small tiles hide on phones; the "+N" button still opens the full viewer
                          'hidden md:block';
                    const showMore = index === tiles.length - 1 && hiddenCount > 0;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setViewerIndex(index)}
                        className={`group relative overflow-hidden focus-visible:outline-2 focus-visible:outline-yellow-400 ${spans}`}
                        aria-label={`Open ${item.kind === 'video' ? 'video' : 'photo'} ${index + 1} of ${media.length}`}
                      >
                        <MediaThumb
                          item={item}
                          alt={`${property.title} — ${index + 1}`}
                          sizes={isMain ? '(min-width: 768px) 50vw, 100vw' : '25vw'}
                          priority={isMain}
                        />
                        {showMore && (
                          <span className="theme-dark absolute inset-0 flex items-center justify-center bg-black/60 text-lg font-semibold text-white">
                            +{hiddenCount} more
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
              {media.length > 1 && (
                <button
                  onClick={() => setViewerIndex(0)}
                  className="mt-3 text-sm text-yellow-400 hover:text-yellow-300 md:hidden"
                >
                  {`View all ${media.length} photos & videos`}
                </button>
              )}
            </div>

            <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] 2xl:grid-cols-[minmax(0,1fr)_420px]">
              {/* Details */}
              <div className="min-w-0 space-y-10">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{property.title}</h1>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        property.isAvailable ? 'bg-green-500/15 text-green-400' : 'bg-white/10 text-gray-400'
                      }`}
                    >
                      {property.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-gray-400">
                    <MapPin size={16} />
                    {formatLocation(property.lga, property.state, property.country)}
                  </p>
                  {/* On phones the rent card sits below the units, so show the rent here too */}
                  <p className="mt-3 text-2xl font-bold text-yellow-400 lg:hidden">
                    {formatNaira(property.price)}
                    <span className="ml-1 text-sm font-normal text-gray-400">/ year</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {facts.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                      <Icon size={18} className="text-yellow-400" />
                      <p className="mt-3 text-xs uppercase tracking-wider text-gray-500">{label}</p>
                      <p className="mt-0.5 text-lg font-semibold capitalize">{value}</p>
                    </div>
                  ))}
                </div>

                <section>
                  <h2 className="text-2xl font-semibold">About this property</h2>
                  <p className="mt-3 max-w-3xl whitespace-pre-wrap leading-relaxed text-gray-300">{property.description}</p>
                </section>

                {property.amenities?.length > 0 && (
                  <section>
                    <h2 className="text-2xl font-semibold">Amenities</h2>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {property.amenities.map((amenity) => (
                        <li key={amenity} className="flex items-center gap-2 text-gray-300">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow-400/15 text-yellow-400">
                            <Check size={14} />
                          </span>
                          {amenity}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                <AvailableUnits propertyId={property._id} ownerId={property.owner?._id} onLoaded={setAvailableCount} />
              </div>

              {/* Summary */}
              <aside className="lg:sticky lg:top-24 lg:self-start">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                  <p className="text-sm text-gray-400">Annual rent from</p>
                  <p className="mt-1 text-3xl font-bold text-yellow-400">
                    {formatNaira(property.price)}
                    <span className="ml-1 text-base font-normal text-gray-400">/ year</span>
                  </p>
                  {availableCount !== null && (
                    <p className="mt-2 text-sm text-gray-300">
                      {availableCount} unit{availableCount === 1 ? '' : 's'} available
                    </p>
                  )}
                  <a
                    href="#units"
                    className="mt-6 flex w-full items-center justify-center rounded-lg bg-yellow-400 py-3 font-semibold text-black transition-colors hover:bg-yellow-300"
                  >
                    View available units
                  </a>
                  <p className="mt-3 text-center text-xs text-gray-500">Pick a unit and apply. PropEase manages the tenancy.</p>

                  {property.owner && (
                    <div className="mt-6 border-t border-white/10 pt-6">
                      <p className="text-xs uppercase tracking-wider text-gray-500">Listed by</p>
                      <p className="mt-1 font-medium">
                        {property.owner.firstName} {property.owner.lastName}
                      </p>
                      <a
                        href={`mailto:${property.owner.email}`}
                        className="mt-1 inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-yellow-400"
                      >
                        <Mail size={14} />
                        {property.owner.email}
                      </a>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </>
        )}
      </main>

      {viewerIndex !== null && property && (
        <MediaLightbox
          items={media}
          startIndex={viewerIndex}
          title={property.title}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </div>
  );
}
