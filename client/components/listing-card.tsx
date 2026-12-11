import Link from 'next/link';
import { Building2, Camera, MapPin, Maximize2, Play } from 'lucide-react';
import { formatLabel, formatLocation, formatNaira } from '@/lib/format';
import { isVideoUrl } from '@/lib/media';
import { Property } from '@/types/property';
import MediaThumb from './media-thumb';
import { previewFromUrl } from './media-picker';

/** A property in the public listings grid. The whole card links to its page. */
export default function ListingCard({ property, priority = false }: { property: Property; priority?: boolean }) {
  const cover = property.images[0];
  const hasVideo = property.images.some(isVideoUrl);

  return (
    <Link
      href={`/listings/${property._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition duration-300 hover:-translate-y-1 hover:border-yellow-400/60 hover:shadow-[0_12px_40px_-12px_rgba(250,204,21,0.25)] focus-visible:outline-2 focus-visible:outline-yellow-400"
    >
      <div className="relative aspect-[4/3]">
        {cover ? (
          <MediaThumb
            item={previewFromUrl(cover)}
            alt={property.title}
            sizes="(min-width: 2200px) 20vw, (min-width: 1536px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-white/[0.06] to-white/[0.02] text-gray-600">
            <Building2 size={48} strokeWidth={1.25} />
          </div>
        )}
        <div className="theme-dark pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
        {property.usage && (
          <span className="theme-dark absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-xs font-medium capitalize text-white backdrop-blur">
            {property.usage}
          </span>
        )}
        {property.images.length > 0 && (
          <span className="theme-dark absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs text-white backdrop-blur">
            {hasVideo ? <Play size={12} fill="currentColor" /> : <Camera size={12} />}
            {property.images.length}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xl font-semibold text-yellow-400">
          {formatNaira(property.price)}
          <span className="ml-1 text-sm font-normal text-gray-400">/ year</span>
        </p>
        <h3 className="mt-1 truncate text-lg font-semibold text-white">{property.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-400">
          <MapPin size={14} className="shrink-0" />
          <span className="truncate">{formatLocation(property.lga, property.state)}</span>
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-4 text-xs text-gray-300">
          {property.propertyType && (
            <span className="rounded-md bg-white/[0.06] px-2 py-1 capitalize">{formatLabel(property.propertyType)}</span>
          )}
          {property.totalUnits !== undefined && (
            <span className="rounded-md bg-white/[0.06] px-2 py-1">
              {property.totalUnits} unit{property.totalUnits === 1 ? '' : 's'}
            </span>
          )}
          {!!property.size && (
            <span className="flex items-center gap-1 rounded-md bg-white/[0.06] px-2 py-1">
              <Maximize2 size={11} />
              {property.size} sqm
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
