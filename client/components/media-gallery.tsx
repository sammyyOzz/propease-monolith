import { FileText } from 'lucide-react';
import { MediaPreview } from './media-picker';

/** Grid of images/videos. Pass `onRemove` to show a remove button on each item. */
export default function MediaGallery({
  items,
  onRemove,
}: {
  items: MediaPreview[];
  onRemove?: (item: MediaPreview) => void;
}) {
  if (items.length === 0) return null;

  return (
    <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-3">
      {items.map((item) => (
        <div key={item.id} className="relative aspect-square group">
          {item.kind === 'file' ? (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-full flex flex-col items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 text-gray-300 hover:text-white text-xs p-2 text-center break-all"
            >
              <FileText size={28} />
              {item.file?.name ?? 'Open document'}
            </a>
          ) : item.kind === 'video' ? (
            <video
              src={item.url}
              controls
              className="w-full h-full object-cover rounded-lg border border-white/10"
            />
          ) : (
            <img
              src={item.url}
              alt={item.file ? 'New upload preview' : 'Saved media'}
              className="w-full h-full object-cover rounded-lg border border-white/10"
            />
          )}
          {onRemove && (
            <>
              <button
                type="button"
                onClick={() => onRemove(item)}
                className="theme-dark absolute top-1 right-1 w-6 h-6 bg-black/70 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold transition-colors"
                aria-label="Remove media"
              >
                ×
              </button>
              {!item.file && (
                <span className="theme-dark absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/60 text-xs text-white rounded">
                  Saved
                </span>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
