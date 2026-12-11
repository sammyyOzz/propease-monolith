import Image from 'next/image';
import { Play } from 'lucide-react';
import { thumbnailUrl } from '@/lib/media';
import { MediaPreview } from './media-picker';

/**
 * A cover-cropped tile for an image, or for a video (its first frame with a play badge).
 * It fills its parent, which must be positioned (e.g. `relative` with a size or aspect ratio).
 */
export default function MediaThumb({
  item,
  alt,
  sizes,
  priority = false,
}: {
  item: MediaPreview;
  alt: string;
  /** How wide the tile is shown, so Next.js picks a suitable image size */
  sizes: string;
  priority?: boolean;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-white/5">
      <Image
        src={item.kind === 'video' ? thumbnailUrl(item.url) : item.url}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      {item.kind === 'video' && (
        <span className="theme-dark absolute inset-0 flex items-center justify-center bg-black/20">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/70 text-white ring-1 ring-white/30">
            <Play size={20} className="ml-0.5" fill="currentColor" />
          </span>
        </span>
      )}
    </div>
  );
}
