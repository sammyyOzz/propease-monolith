'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { useAuth } from '@/lib/auth';
import { formatLabel, formatLocation, formatNaira } from '@/lib/format';
import { Property } from '@/types/property';
import { PaginatedResponse } from '@/types/api-response';
import { NIGERIA_STATES, PROPERTY_TYPES, PROPERTY_USAGES } from '@/constants/property';

const emptyFilters = { state: '', minPrice: '', maxPrice: '', propertyType: '', usage: '' };

export default function ListingsPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [filters, setFilters] = useState(emptyFilters);
  // The filters the current results were fetched with (used when paging)
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);

  const { user } = useAuth();

  const fetchProperties = useCallback(async (currentPage: number, activeFilters: typeof emptyFilters) => {
    try {
      setLoading(true);
      // Only send filters that are set; the API rejects unknown or empty ones
      const query = Object.fromEntries(Object.entries(activeFilters).filter(([, value]) => value));
      const response = await api.get<PaginatedResponse<Property>>(
        urlBuilder.properties.list({ ...query, page: currentPage, limit: 12 })
      );
      setProperties(response.data.data);
      setTotalPages(response.data.pagination?.pages ?? 1);
      setPage(response.data.pagination?.page ?? 1);
    } catch (err: any) {
      setError(err.message || 'Failed to load properties');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProperties(1, emptyFilters);
  }, [fetchProperties]);

  const setFilter = (field: keyof typeof emptyFilters, value: string) =>
    setFilters((prev) => ({ ...prev, [field]: value }));

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedFilters(filters);
    fetchProperties(1, filters);
  };

  const handleClearFilters = () => {
    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    fetchProperties(1, emptyFilters);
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
              <label className="block text-sm font-medium text-white mb-1">State</label>
              <select value={filters.state} onChange={(e) => setFilter('state', e.target.value)} className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400">
                <option value="" className="bg-black">Any</option>
                {NIGERIA_STATES.map((state) => (
                  <option key={state} value={state} className="bg-black">{state}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Min Price (₦)</label>
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => setFilter('minPrice', e.target.value)}
                placeholder="0"
                min="0"
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Max Price (₦)</label>
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => setFilter('maxPrice', e.target.value)}
                placeholder="Any"
                min="0"
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Property Type</label>
              <select value={filters.propertyType} onChange={(e) => setFilter('propertyType', e.target.value)} className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400">
                <option value="" className="bg-black">Any</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t.value} value={t.value} className="bg-black">{t.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">Usage</label>
              <select value={filters.usage} onChange={(e) => setFilter('usage', e.target.value)} className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white focus:outline-none focus:ring-2 focus:ring-yellow-400">
                <option value="" className="bg-black">Any</option>
                {PROPERTY_USAGES.map((u) => (
                  <option key={u.value} value={u.value} className="bg-black">{u.label}</option>
                ))}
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
                    fetchProperties(newPage, appliedFilters);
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
                    fetchProperties(newPage, appliedFilters);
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
        <p className="text-yellow-400 font-bold mb-2">{formatNaira(property.price)}</p>
        <p className="text-gray-400 text-sm mb-3">
          {formatLocation(property.lga, property.state)}
        </p>
        <div className="flex items-center gap-4 text-sm text-gray-400 mb-4 capitalize">
          <span>{property.usage ?? formatLabel(property.propertyType)}</span>
          {property.totalUnits !== undefined && <span>{property.totalUnits} units</span>}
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
