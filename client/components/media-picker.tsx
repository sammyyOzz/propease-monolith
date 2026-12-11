'use client';

import { useRef } from 'react';
import { Media } from '@/types/media';
import { isVideoUrl } from '@/lib/media';
import MediaGallery from './media-gallery';

export interface MediaPreview {
  id: string;
  url: string;
  kind: 'image' | 'video' | 'file';
  /** Set for newly selected files that still need uploading */
  file?: File;
  /** Set for already-uploaded media that carries Cloudinary metadata */
  media?: Media;
}

export const previewFromUrl = (url: string): MediaPreview => ({
  id: url,
  url,
  kind: isVideoUrl(url) ? 'video' : 'image',
});

export const previewFromMedia = (media: Media): MediaPreview => ({
  id: media.publicId,
  url: media.url,
  kind: media.resourceType === 'raw' ? 'file' : media.resourceType,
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
      kind: file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'image' : 'file',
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

      <MediaGallery items={items} onRemove={handleRemove} />
    </>
  );
}
