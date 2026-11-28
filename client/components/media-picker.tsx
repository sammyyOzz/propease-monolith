'use client';

import { useRef } from 'react';
import { Media } from '@/types/media';

export interface MediaPreview {
  id: string;
  url: string;
  isVideo: boolean;
  /** Set for newly selected files that still need uploading */
  file?: File;
  /** Set for already-uploaded media that carries Cloudinary metadata */
  media?: Media;
}

export const previewFromUrl = (url: string): MediaPreview => ({ id: url, url, isVideo: false });

export const previewFromMedia = (media: Media): MediaPreview => ({
  id: media.publicId,
  url: media.url,
  isVideo: media.resourceType === 'video',
  media,
});

export default function MediaPicker({
  items,
  onChange,
  accept = 'image/*',
  hint,
}: {
  items: MediaPreview[];
  onChange: (items: MediaPreview[]) => void;
  accept?: string;
  hint?: string;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const added: MediaPreview[] = files.map((file) => ({
      id: `new-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      file,
      url: URL.createObjectURL(file),
      isVideo: file.type.startsWith('video/'),
    }));

    onChange([...items, ...added]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = (item: MediaPreview) => {
    if (item.file) {
      URL.revokeObjectURL(item.url);
    }
    onChange(items.filter((i) => i.id !== item.id));
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={accept}
        onChange={handleFileSelect}
        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-yellow-400 file:text-black hover:file:bg-yellow-300"
      />
      {hint && <p className="text-xs text-gray-500 mt-1">{hint}</p>}

      {items.length > 0 && (
        <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-3">
          {items.map((item) => (
            <div key={item.id} className="relative aspect-square group">
              {item.isVideo ? (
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
              <button
                type="button"
                onClick={() => handleRemove(item)}
                className="absolute top-1 right-1 w-6 h-6 bg-black/70 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold transition-colors"
                aria-label="Remove media"
              >
                ×
              </button>
              {!item.file && (
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/60 text-xs text-white rounded">
                  Saved
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
