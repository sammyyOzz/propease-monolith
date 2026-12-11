/** Cloudinary URLs say what they are: …/image/upload/…, …/video/upload/…, …/raw/upload/… */
export const isVideoUrl = (url: string) => url.includes('/video/upload/');

/**
 * An image URL to show for any media URL. For a video, Cloudinary serves its
 * first frame as a JPEG when asked for `so_0` and a .jpg extension.
 */
export const thumbnailUrl = (url: string) =>
  isVideoUrl(url) ? url.replace('/video/upload/', '/video/upload/so_0/').replace(/\.[a-z0-9]+$/i, '.jpg') : url;
