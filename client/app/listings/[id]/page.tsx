'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { useAuth } from '@/lib/auth';
import AvailableUnits from '@/components/available-units';
import { formatLabel, formatLocation, formatNaira } from '@/lib/format';
import { Property } from '@/types/property';
import { PROPERTY_TYPES, PROPERTY_USAGES } from '@/constants/property';

interface Listing extends Property {
  owner: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export default function ListingDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [property, setProperty] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);

  const { user } = useAuth();

  const goToPrevious = useCallback(() => {
    if (!property || property.images.length <= 1) return;
    setSelectedImage((prev) => (prev === 0 ? property.images.length - 1 : prev - 1));
  }, [property]);

  const goToNext = useCallback(() => {
    if (!property || property.images.length <= 1) return;
    setSelectedImage((prev) => (prev === property.images.length - 1 ? 0 : prev + 1));
  }, [property]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!property || property.images.length <= 1) return;
      if (e.key === 'ArrowLeft') {
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        goToNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToPrevious, goToNext, property]);

  useEffect(() => {
    if (!id) return;

    const fetchProperty = async () => {
      try {
        setLoading(true);
        const response = await api.get<{ data: { property: Listing } }>(urlBuilder.properties.get(id));
        setProperty(response.data.property);
      } catch (err: any) {
        setError(err.message || 'Failed to load property');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-black border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="text-xl font-bold text-white">
              PropEase
            </Link>
            <div className="flex items-center gap-4">
              <Link
                href="/listings"
                className="text-white hover:text-yellow-400 transition-colors"
              >
                Browse Listings
              </Link>
              {user ? (
                <Link
                    href="/dashboard"
                    className="px-4 py-2 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition-colors"
                  >
                    Dashboard
                  </Link>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="text-white hover:text-yellow-400 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="px-4 py-2 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition-colors"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
            <p className="mt-4 text-gray-400">Loading property...</p>
          </div>
        ) : !property ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">Property not found.</p>
            <Link
              href="/listings"
              className="mt-4 inline-block text-yellow-400 hover:text-yellow-300"
            >
              Back to listings
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Images */}
            <div>
              {/* Main Image Gallery */}
              <div
                className="relative h-96 bg-gray-800 rounded-lg overflow-hidden mb-4 group"
                onTouchStart={(e) => {
                  const touch = e.touches[0];
                  (e.currentTarget as HTMLDivElement).dataset.touchStartX = touch.clientX.toString();
                }}
                onTouchEnd={(e) => {
                  const touchStartX = parseFloat((e.currentTarget as HTMLDivElement).dataset.touchStartX || '0');
                  const touchEndX = e.changedTouches[0].clientX;
                  const diff = touchStartX - touchEndX;

                  // Swipe threshold of 50px
                  if (Math.abs(diff) > 50) {
                    if (diff > 0) {
                      goToNext();
                    } else {
                      goToPrevious();
                    }
                  }
                }}
              >
                {property.images.length > 0 ? (
                  <>
                    <Image
                      src={property.images[selectedImage]}
                      alt={property.title}
                      fill
                      className="object-cover transition-opacity duration-300"
                    />

                    {/* Image Counter */}
                    <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/60 text-white text-sm font-medium rounded">
                      {selectedImage + 1} / {property.images.length}
                    </div>

                    {/* Navigation Arrows - only show if more than one image */}
                    {property.images.length > 1 && (
                      <>
                        <button
                          onClick={goToPrevious}
                          className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                          aria-label="Previous image"
                        >
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>
                        <button
                          onClick={goToNext}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                          aria-label="Next image"
                        >
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    No image available
                  </div>
                )}
              </div>

              {/* Thumbnail Strip */}
              {property.images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
                  {property.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative h-20 bg-gray-800 rounded overflow-hidden border-2 transition-all duration-200 ${
                        selectedImage === index
                          ? 'border-yellow-400 ring-2 ring-yellow-400/30'
                          : 'border-transparent hover:border-white/30'
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${property.title} - ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">{property.title}</h1>
                  <p className="text-gray-400">
                    {formatLocation(property.lga, property.state)}
                  </p>
                </div>
                <div className={`px-3 py-1 text-sm font-medium rounded ${
                  property.isAvailable
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-500 text-white'
                }`}>
                  {property.isAvailable ? 'Available' : 'Unavailable'}
                </div>
              </div>

              <p className="text-3xl font-bold text-yellow-400 mb-6">
                {formatNaira(property.price)}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                {[
                  ['Type', PROPERTY_TYPES.find((t) => t.value === property.propertyType)?.label ?? formatLabel(property.propertyType)],
                  ['Usage', PROPERTY_USAGES.find((u) => u.value === property.usage)?.label ?? '—'],
                  ['Size', property.size ? `${property.size} sqm` : '—'],
                  ['Units', property.totalUnits ?? '—'],
                ].map(([label, value]) => (
                  <div key={label} className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <p className="text-gray-400 text-sm">{label}</p>
                    <p className="text-2xl font-semibold text-white">{value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white/5 border border-white/10 rounded-lg p-6 mb-6">
                <h2 className="text-lg font-semibold text-white mb-3">Description</h2>
                <p className="text-gray-300 whitespace-pre-wrap">{property.description}</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                <h2 className="text-lg font-semibold text-white mb-3">Contact Owner</h2>
                <p className="text-gray-300">
                  <span className="text-gray-400">Name:</span> {property.owner.firstName} {property.owner.lastName}
                </p>
                <p className="text-gray-300">
                  <span className="text-gray-400">Email:</span> {property.owner.email}
                </p>
              </div>

              <div className="mt-6">
                <Link
                  href="/listings"
                  className="inline-flex items-center text-yellow-400 hover:text-yellow-300"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to listings
                </Link>
              </div>
            </div>
          </div>
        )}

        {property && <AvailableUnits propertyId={property._id} ownerId={property.owner?._id} />}
      </main>
    </div>
  );
}
