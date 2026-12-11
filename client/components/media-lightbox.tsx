'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { thumbnailUrl } from '@/lib/media';
import { MediaPreview } from './media-picker';

/** Full-screen viewer for photos and videos. Arrow keys / swipe to move, Esc to close. */
export default function MediaLightbox({
  items,
  startIndex,
  title,
  onClose,
}: {
  items: MediaPreview[];
  startIndex: number;
  title: string;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const item = items[index];

  const go = useCallback(
    (step: number) => setIndex((current) => (current + step + items.length) % items.length),
    [items.length]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    // Keep the page behind from scrolling
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [go, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} — photo ${index + 1} of ${items.length}`}
      className="theme-dark fixed inset-0 z-[60] flex flex-col bg-black/95"
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) go(diff > 0 ? 1 : -1);
        setTouchStartX(null);
      }}
    >
      <div className="flex items-center justify-between px-4 sm:px-6 h-16 shrink-0 text-white">
        <p className="text-sm text-gray-300 truncate">
          {title} · {index + 1} / {items.length}
        </p>
        <button
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/10"
          aria-label="Close"
        >
          <X size={22} />
        </button>
      </div>

      <div className="relative flex-1 min-h-0 mx-4 sm:mx-16 mb-6">
        {item.kind === 'video' ? (
          <video
            key={item.url}
            src={item.url}
            poster={thumbnailUrl(item.url)}
            controls
            autoPlay
            className="h-full w-full object-contain"
          />
        ) : (
          <Image key={item.url} src={item.url} alt={title} fill sizes="100vw" className="object-contain" />
        )}
      </div>

      {items.length > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Previous"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={() => go(1)}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Next"
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}
    </div>
  );
}
