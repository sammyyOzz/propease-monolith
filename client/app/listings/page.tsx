'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { useAuth } from '@/lib/auth';

interface Property {
  _id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  images: string[];
  isAvailable: boolean;
}

interface PaginatedResponse<T> {
  data: {
    data: T[]
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export default function ListingsPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filter states
  const [location, setLocation] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');

  const { user } = useAuth();

  const fetchProperties = useCallback(async (currentPage = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', currentPage.toString());
      params.append('limit', '12');
      if (location) params.append('location', location);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (bedrooms) params.append('bedrooms', bedrooms);
      if (bathrooms) params.append('bathrooms', bathrooms);

      const response = await api.get<PaginatedResponse<Property>>(urlBuilder.properties.list(Object.fromEntries(params)));
      setProperties(response.data.data);
      setTotalPages(response.pagination?.pages);
      setPage(response.pagination?.page);
    } catch (err: any) {
      setError(err.message || 'Failed to load properties');
    } finally {
      setLoading(false);
    }
  }, [location, minPrice, maxPrice, bedrooms, bathrooms]);

  useEffect(() => {
    fetchProperties(1);
  }, []);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProperties(1);
  };

  const handleClearFilters = () => {
    setLocation('');
    setMinPrice('');
    setMaxPrice('');
    setBedrooms('');
    setBathrooms('');
    setPage(1);
    fetchProperties(1);
  };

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
      {/* <AuthButtons /> */}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-white mb-8">Browse Properties</h1>

        {/* Filters */}
        <div className="bg-white/5 border border-white/10 rounded-lg p-6 mb-8">
          <form onSubmit={handleFilterSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, neighborhood..."
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Min Price</label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                min="0"
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Max Price</label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Any"
                min="0"
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Bedrooms</label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option value="" className="bg-black">Any</option>
                <option value="1" className="bg-black">1+</option>
                <option value="2" className="bg-black">2+</option>
                <option value="3" className="bg-black">3+</option>
                <option value="4" className="bg-black">4+</option>
                <option value="5" className="bg-black">5+</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Bathrooms</label>
              <select
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option value="" className="bg-black">Any</option>
                <option value="1" className="bg-black">1+</option>
                <option value="2" className="bg-black">2+</option>
                <option value="3" className="bg-black">3+</option>
              </select>
            </div>

            <div className="lg:col-span-5 flex gap-4">
              <button
                type="submit"
                className="px-6 py-2 bg-yellow-400 text-black font-medium rounded hover:bg-yellow-300 transition-colors"
              >
                Filter
              </button>
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-6 py-2 border border-white/20 text-white rounded hover:bg-white/5 transition-colors"
              >
                Clear
              </button>
            </div>
          </form>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
            <p className="mt-4 text-gray-400">Loading properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No properties found matching your criteria.</p>
            <button
              onClick={handleClearFilters}
              className="mt-4 text-yellow-400 hover:text-yellow-300"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  onClick={() => {
                    const newPage = Math.max(1, page - 1);
                    setPage(newPage);
                    fetchProperties(newPage);
                  }}
                  disabled={page === 1}
                  className="px-4 py-2 border border-white/20 text-white rounded hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <span className="text-gray-400">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => {
                    const newPage = Math.min(totalPages, page + 1);
                    setPage(newPage);
                    fetchProperties(newPage);
                  }}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-white/20 text-white rounded hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function PropertyCard({ property }: { property: Property }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-lg overflow-hidden hover:border-yellow-400/50 transition-colors">
      <div className="relative h-48 bg-gray-800">
        {property.images.length > 0 ? (
          <Image
            src={property.images[0]}
            alt={property.title}
            fill
            className="object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            No image
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-1">{property.title}</h3>
        <p className="text-yellow-400 font-bold mb-2">${property.price.toLocaleString()}</p>
        <p className="text-gray-400 text-sm mb-3">{property.location}</p>
        <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
          <span>{property.bedrooms} beds</span>
          <span>{property.bathrooms} baths</span>
        </div>
        <Link
          href={`/listings/${property._id}`}
          className="block w-full text-center py-2 border border-yellow-400 text-yellow-400 rounded hover:bg-yellow-400 hover:text-black transition-colors"
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
