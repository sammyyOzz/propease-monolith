import { config } from "@/config";
import { AMENITIES_OPTIONS, CATEGORIES, NIGERIA_STATES, NIGERIA_STATES_LGAS, PROPERTY_TYPES } from "@/constants/property";
import api from "@/lib/api";
import { urlBuilder } from "@/lib/query-builder";
import { Property } from "@/types/property";
import { useState, useRef, useCallback, useEffect } from "react";

interface ImagePreview {
  id: string;
  file?: File;
  url: string;
  isExisting: boolean;
}

interface FormErrors {
  [key: string]: string;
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
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    title: property?.title || '',
    description: property?.description || '',
    price: property?.price?.toString() || '',
    propertyType: property?.propertyType || '',
    category: property?.category || '',
    country: property?.country || 'Nigeria',
    state: property?.state || '',
    lga: property?.lga || '',
    size: property?.size?.toString() || '',
    totalUnits: property?.totalUnits?.toString() || '',
    isAvailable: property?.isAvailable ?? true,
    amenities: property?.amenities || [],
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>(() => {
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

  // Auto-set totalUnits for single-unit property types
  useEffect(() => {
    const singleUnitTypes = ['shortlet', 'penthouse', 'warehouse'];
    if (singleUnitTypes.includes(formData.propertyType)) {
      setFormData((prev) => ({
        ...prev,
        totalUnits: '1',
      }));
    }
  }, [formData.propertyType]);

  const handleChange = (field: string, value: string | boolean | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user changes it
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleStateChange = (state: string) => {
    setFormData((prev) => ({ ...prev, state, lga: '' }));
    if (errors.state || errors.lga) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.state;
        delete next.lga;
        return next;
      });
    }
  };

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newPreviews: ImagePreview[] = [];
    Array.from(files).forEach((file) => {
      const id = `new-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
      newPreviews.push({
        id,
        file,
        url: URL.createObjectURL(file),
        isExisting: false,
      });
    });

    setImagePreviews((prev) => [...prev, ...newPreviews]);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const removeImagePreview = useCallback((id: string) => {
    setImagePreviews((prev) => {
      const image = prev.find((img) => img.id === id);
      if (image) {
        if (image.isExisting) {
          setRemovedExistingImages((removed) => [...removed, image.url]);
        } else if (image.url.startsWith('blob:')) {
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
      data.append('upload_preset', config.cloudinaryUploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${config.cloudinaryCloudName}/image/upload`,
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

  const validateStep1 = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    if (!formData.propertyType) {
      newErrors.propertyType = 'Property type is required';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    const singleUnitTypes = ['shortlet', 'penthouse', 'warehouse'];
    if (!singleUnitTypes.includes(formData.propertyType)) {
      if (formData.totalUnits.trim() && (isNaN(parseInt(formData.totalUnits, 10)) || parseInt(formData.totalUnits, 10) < 0)) {
        newErrors.totalUnits = 'Total units must be a valid number';
      }
    }

    if (!formData.state) {
      newErrors.state = 'State is required';
    }

    if (!formData.lga) {
      newErrors.lga = 'LGA is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.size.trim()) {
      newErrors.size = 'Size is required';
    } else if (isNaN(parseFloat(formData.size)) || parseFloat(formData.size) < 0) {
      newErrors.size = 'Size must be a valid number';
    }

    if (!formData.price.trim()) {
      newErrors.price = 'Price is required';
    } else if (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) < 0) {
      newErrors.price = 'Price must be a valid number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    setCurrentStep(1);
    setErrors({});
  };

  const addAmenity = (amenity: string) => {
    if (amenity && !formData.amenities.includes(amenity)) {
      handleChange('amenities', [...formData.amenities, amenity]);
    }
  };

  const removeAmenity = (amenity: string) => {
    handleChange('amenities', formData.amenities.filter((a) => a !== amenity));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setError('');
    setLoading(true);

    try {
      let newImageUrls: string[] = [];

      const newFiles = imagePreviews
        .filter((img) => !img.isExisting && img.file)
        .map((img) => img.file!);

      if (newFiles.length > 0) {
        setUploadLoading(true);
        newImageUrls = await uploadImagesToCloudinary(newFiles);
        setUploadLoading(false);
      }

      const existingUrls = imagePreviews
        .filter((img) => img.isExisting)
        .map((img) => img.url);

      const allImageUrls = [...existingUrls, ...newImageUrls];

      const payload = {
        title: formData.title,
        description: formData.description,
        price: parseFloat(formData.price),
        propertyType: formData.propertyType,
        category: formData.category,
        country: formData.country,
        state: formData.state,
        lga: formData.lga,
        size: parseFloat(formData.size),
        totalUnits: formData.totalUnits ? parseInt(formData.totalUnits, 10) : undefined,
        amenities: formData.amenities,
        isAvailable: formData.isAvailable,
        images: allImageUrls.length > 0 ? allImageUrls : undefined,
        removedImages: removedExistingImages.length > 0 ? removedExistingImages : undefined,
      };

      if (property) {
        await api.put(urlBuilder.properties.update(property._id), payload);
      } else {
        await api.post(urlBuilder.properties.create(), payload);
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Failed to save property');
    } finally {
      setLoading(false);
      setUploadLoading(false);
    }
  };

  const singleUnitTypes = ['shortlet', 'penthouse', 'warehouse'];
  const isSingleUnit = singleUnitTypes.includes(formData.propertyType);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-black border border-white/10 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">
              {property ? 'Edit Property' : 'Add New Property'}
            </h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-white text-2xl leading-none">
              ×
            </button>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-4 mb-6">
            <div className={`flex-1 py-2 px-3 rounded text-center text-sm font-medium transition-colors ${
              currentStep === 1 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-gray-400'
            }`}>
              Step 1 of 2
            </div>
            <div className={`flex-1 py-2 px-3 rounded text-center text-sm font-medium transition-colors ${
              currentStep === 2 ? 'bg-yellow-400 text-black' : 'bg-white/10 text-gray-400'
            }`}>
              Step 2 of 2
            </div>
          </div>

          {error && (
            <div className="mb-4 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {currentStep === 1 && (
              <>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter property title"
                  />
                  {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-1">Property Type</label>
                    <select
                      value={formData.propertyType}
                      onChange={(e) => handleChange('propertyType', e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                      <option value="" className="bg-black">Select type</option>
                      {PROPERTY_TYPES.map((t) => (
                        <option key={t.value} value={t.value} className="bg-black">{t.label}</option>
                      ))}
                    </select>
                    {errors.propertyType && <p className="text-xs text-red-500 mt-1">{errors.propertyType}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleChange('category', e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                      <option value="" className="bg-black">Select category</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value} className="bg-black">{c.label}</option>
                      ))}
                    </select>
                    {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Describe the property"
                  />
                  {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Total Units</label>
                  <input
                    type="number"
                    value={formData.totalUnits}
                    onChange={(e) => handleChange('totalUnits', e.target.value)}
                    min="0"
                    disabled={isSingleUnit}
                    readOnly={isSingleUnit}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:text-gray-400 disabled:cursor-not-allowed"
                    placeholder={isSingleUnit ? '1' : 'Enter total units'}
                  />
                  {isSingleUnit && (
                    <p className="text-xs text-gray-500 mt-1">Not applicable</p>
                  )}
                  {errors.totalUnits && <p className="text-xs text-red-500 mt-1">{errors.totalUnits}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Country</label>
                  <input
                    type="text"
                    value={formData.country}
                    disabled
                    readOnly
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-gray-400 focus:outline-none cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-1">State</label>
                    <select
                      value={formData.state}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    >
                      <option value="" className="bg-black">Select state</option>
                      {NIGERIA_STATES.map((s) => (
                        <option key={s} value={s} className="bg-black">{s}</option>
                      ))}
                    </select>
                    {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-white mb-1">LGA</label>
                    <select
                      value={formData.lga}
                      onChange={(e) => handleChange('lga', e.target.value)}
                      disabled={!formData.state}
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:text-gray-400 disabled:cursor-not-allowed"
                    >
                      <option value="" className="bg-black">Select LGA</option>
                      {formData.state && NIGERIA_STATES_LGAS[formData.state]?.map((lga) => (
                        <option key={lga} value={lga} className="bg-black">{lga}</option>
                      ))}
                    </select>
                    {errors.lga && <p className="text-xs text-red-500 mt-1">{errors.lga}</p>}
                  </div>
                </div>

                <div className="flex items-center pt-2">
                  <input
                    type="checkbox"
                    id="isAvailable"
                    checked={formData.isAvailable}
                    onChange={(e) => handleChange('isAvailable', e.target.checked)}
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
                    type="button"
                    onClick={handleNext}
                    className="flex-1 py-3 px-4 bg-yellow-400 text-black font-semibold rounded hover:bg-yellow-300 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </>
            )}

            {currentStep === 2 && (
              <>
                <div>
                  <label className="block text-sm font-medium text-white mb-1">Size (sqm)</label>
                  <input
                    type="number"
                    value={formData.size}
                    onChange={(e) => handleChange('size', e.target.value)}
                    min="0"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter size in square meters"
                  />
                  {errors.size && <p className="text-xs text-red-500 mt-1">{errors.size}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Price</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    min="0"
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    placeholder="Enter price"
                  />
                  {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-white mb-1">Amenities & Facilities</label>
                  <select
                    value=""
                    onChange={(e) => {
                      addAmenity(e.target.value);
                      e.target.value = '';
                    }}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  >
                    <option value="" className="bg-black">Select an amenity</option>
                    {AMENITIES_OPTIONS.map((a) => (
                      <option key={a} value={a} className="bg-black">{a}</option>
                    ))}
                  </select>

                  {formData.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {formData.amenities.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-400/20 text-yellow-400 text-sm rounded-full"
                        >
                          {amenity}
                          <button
                            type="button"
                            onClick={() => removeAmenity(amenity)}
                            className="text-yellow-400 hover:text-white font-bold ml-1"
                            aria-label={`Remove ${amenity}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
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

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 py-3 px-4 border border-white/20 text-white rounded hover:bg-white/5 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading || uploadLoading}
                    className="flex-1 py-3 px-4 bg-yellow-400 text-black font-semibold rounded hover:bg-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {uploadLoading ? 'Uploading Images...' : loading ? 'Saving...' : (property ? 'Update Property' : 'Create Property')}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default PropertyForm;
