const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

export const config = {
  cloudinaryCloudName: CLOUDINARY_CLOUD_NAME,
  cloudinaryUploadPreset: CLOUDINARY_UPLOAD_PRESET,
}