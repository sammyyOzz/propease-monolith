import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config/config';
import logger from '../utils/logger';

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

class CloudinaryService {
  async uploadImages(files: Express.Multer.File[]): Promise<string[]> {
    const uploadPromises = files.map(async (file) => {
      try {
        const base64String = file.buffer.toString('base64');
        const dataUri = `data:${file.mimetype};base64,${base64String}`;

        const result = await cloudinary.uploader.upload(dataUri, {
          folder: 'properties',
          resource_type: 'image',
        });

        return result.secure_url;
      } catch (error) {
        logger.error('Cloudinary upload error:', error);
        throw new Error(`Failed to upload image: ${file.originalname}`);
      }
    });

    return await Promise.all(uploadPromises);
  }
}

export const cloudinaryService = new CloudinaryService();
export default cloudinaryService;
