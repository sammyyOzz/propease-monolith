import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config/config';
import logger from '../utils/logger';
import { IMedia } from '../types/media.types';

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  timeout: 10000, // 10 second timeout
});

logger.info(`Cloudinary configured with cloud_name: ${config.cloudinary.cloudName}, api_key: ${config.cloudinary.apiKey ? '***' + config.cloudinary.apiKey.slice(-4) : 'missing'}`);

class CloudinaryService {
  /**
   * Extract public_id from Cloudinary URL
   * URL format: https://res.cloudinary.com/<cloud_name>/<resource_type>/<type>/v<version>/<folder>/public_id.<ext>
   * We need to extract: folder/public_id (without extension)
   */
  private extractPublicId(url: string, resourceType: IMedia['resourceType'] = 'image'): string | null {
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;

      // Split path and remove empty strings
      const parts = pathname.split('/').filter(Boolean);

      // Cloudinary URL structure: /cloud_name/resource_type/type/vVERSION/folder/public_id.ext
      // We need to skip cloud_name (0), resource_type (1), type (2), and version (3)
      if (parts.length < 5) {
        return null;
      }

      // Skip first 4 parts: cloud_name, resource_type, type, version
      // Handle optional version (starts with 'v' followed by digits)
      let startIndex = 3;
      if (parts[3] && /^v\d+$/.test(parts[3])) {
        startIndex = 4;
      }

      // Extract public_id with folder
      const publicIdWithExt = parts.slice(startIndex).join('/');
      // Raw files (e.g. PDFs) keep their extension in the public_id
      if (resourceType === 'raw') {
        return publicIdWithExt;
      }

      // Remove file extension
      const lastDotIndex = publicIdWithExt.lastIndexOf('.');
      const publicId = lastDotIndex > 0 ? publicIdWithExt.slice(0, lastDotIndex) : publicIdWithExt;

      return publicId;
    } catch (error) {
      logger.error('Failed to extract public_id from URL:', error);
      return null;
    }
  }

  /** "image" | "video" | "raw", read from a Cloudinary delivery URL (…/<type>/upload/…). */
  private resourceTypeOf(url: string): IMedia['resourceType'] {
    if (url.includes('/video/upload/')) return 'video';
    if (url.includes('/raw/upload/')) return 'raw';
    return 'image';
  }

  /** Delete files given only their URLs (e.g. property media), each with its own resource type. */
  async deleteByUrls(urls: string[]): Promise<void> {
    if (urls.length === 0) return;
    logger.info(`Attempting to delete ${urls.length} files from Cloudinary`);

    const media: IMedia[] = [];

    urls.forEach((url) => {
      const resourceType = this.resourceTypeOf(url);
      const publicId = this.extractPublicId(url, resourceType);

      if (!publicId) {
        logger.warn(`Could not extract public_id from URL: ${url}`);
        return;
      }

      media.push({ url, publicId, resourceType });
    });

    await this.deleteMedia(media);
  }

  async deleteMedia(media: IMedia[]): Promise<void> {
    const deletePromises = media.map(async ({ publicId, resourceType }) => {
      try {
        const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
        logger.info(`Cloudinary destroy result for ${publicId}:`, result);
      } catch (error) {
        logger.error(`Failed to delete ${resourceType} from Cloudinary: ${publicId}`, error);
        // Don't throw - deletion failure shouldn't block the update
      }
    });

    await Promise.all(deletePromises);
  }
}

export const cloudinaryService = new CloudinaryService();
export default cloudinaryService;
