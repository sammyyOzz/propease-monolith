import { config } from '@/config';
import { Media } from '@/types/media';

export async function uploadToCloudinary(file: File): Promise<Media> {
  const data = new FormData();
  data.append('file', file);
  data.append('upload_preset', config.cloudinaryUploadPreset);

  // "auto" lets Cloudinary detect images, videos and raw files (e.g. PDFs)
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${config.cloudinaryCloudName}/auto/upload`,
    {
      method: 'POST',
      body: data,
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to upload file: ${file.name}`);
  }

  const result = await response.json();

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type,
  };
}

export function uploadFilesToCloudinary(files: File[]): Promise<Media[]> {
  return Promise.all(files.map(uploadToCloudinary));
}
