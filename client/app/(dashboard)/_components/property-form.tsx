import api from "@/lib/api";
import { Property } from "@/types/property";
import { useState, useRef, useCallback } from "react";

const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || '';
const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || '';

interface ImagePreview {
  id: string;
  file?: File;
  url: string;
  isExisting: boolean;
}

function PropertyForm({
  property,
  onSuccess,
  onCancel
}: {
  property: Property | null;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    title: property?.title || '',
    description: property?.description || '',
    price: property?.price?.toString() || '',
    location: property?.location || '',
    bedrooms: property?.bedrooms?.toString() || '',
    bathrooms: property?.bathrooms?.toString() || '',
    isAvailable: property?.isAvailable ?? true,
  });
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>(() => {
    // Initialize with existing images if editing
    if (property?.images && property.images.length > 0) {
      return property.images.map((url, index) => ({
        id: `existing-${index}-${Date.now()}`,
        url,
        isExisting: true,
      }));
    }
    return [];
  });
  const [removedExistingImages, setRemovedExistingImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newPreviews: ImagePreview[] = [];
    Array.from(files).forEach((file) => {
      const id = `new-${file.name}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      newPreviews.push({
        id,
        file,
        url: URL.createObjectURL(file),
        isExisting: false,
      });
    });

    setImagePreviews((prev) => [...prev, ...newPreviews]);

    // Reset file input so the same files can be selected again if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const removeImagePreview = useCallback((id: string) => {
    setImagePreviews((prev) => {
      const image = prev.find((img) => img.id === id);
      if (image) {
        // If it was an existing image, track it for removal
        if (image.isExisting) {
          setRemovedExistingImages((removed) => [...removed, image.url]);
        } else if (image.url.startsWith('blob:')) {
          // Clean up object URL for new images
          URL.revokeObjectURL(image.url);
        }
      }
      return prev.filter((img) => img.id !== id);
    });
  }, []);

  const uploadImagesToCloudinary = async (files: File[]): Promise<string[]> => {
    const uploadPromises = files.map(async (file) => {
      const data = new FormData();
      data.append('file', file);
      data.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: 'POST',
          body: data,
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to upload image: ${file.name}`);
      }

      const result = await response.json();
      return result.secure_url as string;
    });

    return Promise.all(uploadPromises);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let newImageUrls: string[] = [];

      // Get new files to upload (non-existing images)
      const newFiles = imagePreviews
        .filter((img) => !img.isExisting && img.file)
        .map((img) => img.file!);

      // Upload new images to Cloudinary
      if (newFiles.length > 0) {
        setUploadLoading(true);
        newImageUrls = await uploadImagesToCloudinary(newFiles);
        setUploadLoading(false);
      }

      // Get existing image URLs that weren't removed
      const existingUrls = imagePreviews
        .filter((img) => img.isExisting)
        .map((img) => img.url);

      const allImageUrls = [...existingUrls, ...newImageUrls];

      const payload = {
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        location: formData.location,
        bedrooms: parseInt(formData.bedrooms, 10),
        bathrooms: parseFloat(formData.bathrooms),
        isAvailable: formData.isAvailable,
        images: allImageUrls.length > 0 ? allImageUrls : undefined,
        removedImages: removedExistingImages.length > 0 ? removedExistingImages : undefined,
      };

      if (property) {
        await api.put(`/v1/properties/${property._id}`, payload);
      } else {
        await api.post('/v1/properties', payload);
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to save property');
    } finally {
      setLoading(false);
      setUploadLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-black border border-white/10 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">
              {property ? 'Edit Property' : 'Add New Property'}
            </h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
              ×
            </button>
          </div>

          {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={3}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1">Price</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                  min="0"
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white mb-1">Bedrooms</label>
                <input
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  required
                  min="0"
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-1">Bathrooms</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  required
                  min="0"
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Images</label>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-yellow-400 file:text-black hover:file:bg-yellow-300"
              />
              <p className="text-xs text-gray-500 mt-1">
                {property ? 'Select images to add to existing ones' : 'Select one or more images'}
              </p>

              {/* Image Preview Grid */}
              {imagePreviews.length > 0 && (
                <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {imagePreviews.map((image) => (
                    <div key={image.id} className="relative aspect-square group">
                      <img
                        src={image.url}
                        alt={image.isExisting ? 'Existing property image' : 'New image preview'}
                        className="w-full h-full object-cover rounded-lg border border-white/10"
                      />
                      <button
                        type="button"
                        onClick={() => removeImagePreview(image.id)}
                        className="absolute top-1 right-1 w-6 h-6 bg-black/70 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold transition-colors"
                        aria-label="Remove image"
                      >
                        ×
                      </button>
                      {image.isExisting && (
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-black/60 text-xs text-white rounded">
                          Saved
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isAvailable"
                checked={formData.isAvailable}
                onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                className="h-4 w-4 text-yellow-400 focus:ring-yellow-400 border-white/10 rounded"
              />
              <label htmlFor="isAvailable" className="ml-2 text-sm text-white">
                Available for rent/sale
              </label>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-3 px-4 border border-white/20 text-white rounded hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || uploadLoading}
                className="flex-1 py-3 px-4 bg-yellow-400 text-black font-semibold rounded hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {uploadLoading ? 'Uploading Images...' : loading ? 'Saving...' : (property ? 'Update Property' : 'Create Property')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default PropertyForm