'use client';

import { useCallback, useEffect, useState } from 'react';
import { Building2, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { Property } from '@/types/property';
import { PaginatedResponse } from '@/types/api-response';
import { NIGERIA_STATES, PROPERTY_TYPES, PROPERTY_USAGES } from '@/constants/property';
import Navbar from '@/components/navbar';
import ListingCard from '@/components/listing-card';

const PAGE_SIZE = 12;

const emptyFilters = { state: '', minPrice: '', maxPrice: '', propertyType: '', usage: '' };

const fieldClass =
  'w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:border-yellow-400 focus:outline-none';

/** Public listings: a filter bar over a full-width grid of properties. */
export default function ListingsPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState(emptyFilters);
  // The filters the current results were fetched with (used when paging)
  const [appliedFilters, setAppliedFilters] = useState(emptyFilters);

  const fetchProperties = useCallback(async (currentPage: number, activeFilters: typeof emptyFilters) => {
    setLoading(true);
    setError('');
    try {
      // Only send filters that are set; empty values would be rejected
      const query = Object.fromEntries(Object.entries(activeFilters).filter(([, value]) => value));
      const response = await api.get<PaginatedResponse<Property>>(
        urlBuilder.properties.list({ ...query, page: currentPage, limit: PAGE_SIZE })
      );
      setProperties(response.data.data);
      setTotalPages(response.data.pagination?.pages || 1);
      setPage(response.data.pagination?.page ?? 1);
      setTotal(response.data.pagination?.total ?? response.data.data.length);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load properties'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    fetchProperties(1, emptyFilters);
  }, [fetchProperties]);

  const setFilter = (field: keyof typeof emptyFilters, value: string) =>
    setFilters((prev) => ({ ...prev, [field]: value }));

  const applyFilters = (next: typeof emptyFilters) => {
    setFilters(next);
    setAppliedFilters(next);
    fetchProperties(1, next);
  };

  const goToPage = (next: number) => {
    fetchProperties(next, appliedFilters);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasFilters = Object.values(appliedFilters).some(Boolean);

  return (
    <div className="min-h-screen bg-black bg-texture text-white">
      <Navbar />

      <main className="pt-16">
        {/* Header and filters */}
        <section className="relative overflow-hidden border-b border-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 right-0 h-96 w-[60vw] rounded-full bg-yellow-400/10 blur-3xl"
          />
          <div className="relative px-4 py-12 sm:px-6 lg:px-10 lg:py-16 2xl:px-16">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-yellow-400">Browse listings</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Find a place that fits</h1>
            <p className="mt-3 max-w-2xl text-gray-400">
              Homes and commercial spaces across Nigeria, managed end to end by PropEase.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyFilters(filters);
              }}
              className="mt-8 grid gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1fr_auto]"
            >
              <label className="block">
                <span className="mb-1 block px-1 text-xs text-gray-400">State</span>
                <select value={filters.state} onChange={(e) => setFilter('state', e.target.value)} className={fieldClass}>
                  <option value="" className="bg-black">Anywhere</option>
                  {NIGERIA_STATES.map((state) => (
                    <option key={state} value={state} className="bg-black">{state}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block px-1 text-xs text-gray-400">Min rent / year (₦)</span>
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={filters.minPrice}
                  onChange={(e) => setFilter('minPrice', e.target.value)}
                  placeholder="No minimum"
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="mb-1 block px-1 text-xs text-gray-400">Max rent / year (₦)</span>
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={filters.maxPrice}
                  onChange={(e) => setFilter('maxPrice', e.target.value)}
                  placeholder="No maximum"
                  className={fieldClass}
                />
              </label>
              <label className="block">
                <span className="mb-1 block px-1 text-xs text-gray-400">Property type</span>
                <select
                  value={filters.propertyType}
                  onChange={(e) => setFilter('propertyType', e.target.value)}
                  className={fieldClass}
                >
                  <option value="" className="bg-black">Any type</option>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t.value} value={t.value} className="bg-black">{t.label}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block px-1 text-xs text-gray-400">Usage</span>
                <select value={filters.usage} onChange={(e) => setFilter('usage', e.target.value)} className={fieldClass}>
                  <option value="" className="bg-black">Any usage</option>
                  {PROPERTY_USAGES.map((u) => (
                    <option key={u.value} value={u.value} className="bg-black">{u.label}</option>
                  ))}
                </select>
              </label>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="flex h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-yellow-400 px-6 font-semibold text-black transition-colors hover:bg-yellow-300"
                >
                  <Search size={16} />
                  Search
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Results */}
        <section className="px-4 py-10 sm:px-6 lg:px-10 2xl:px-16">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-gray-400" aria-live="polite">
              {loading ? 'Loading properties…' : `${total} propert${total === 1 ? 'y' : 'ies'}`}
            </p>
            {hasFilters && (
              <button onClick={() => applyFilters(emptyFilters)} className="text-sm text-yellow-400 hover:text-yellow-300">
                Clear filters
              </button>
            )}
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-3 text-red-400">{error}</div>
          )}

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 3xl:grid-cols-5">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                  <div className="aspect-[4/3] animate-pulse bg-white/[0.06]" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-1/2 animate-pulse rounded bg-white/[0.08]" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-white/[0.06]" />
                    <div className="h-4 w-1/3 animate-pulse rounded bg-white/[0.06]" />
                  </div>
                </div>
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 px-6 py-24 text-center">
              <Building2 size={48} strokeWidth={1.25} className="text-gray-600" />
              <p className="mt-4 text-lg font-medium">No properties match your search</p>
              <p className="mt-1 text-sm text-gray-400">Try a different state or a wider rent range.</p>
              {hasFilters && (
                <button
                  onClick={() => applyFilters(emptyFilters)}
                  className="mt-6 rounded-lg border border-white/20 px-5 py-2 text-sm hover:bg-white/5"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 3xl:grid-cols-5">
              {properties.map((property, index) => (
                <ListingCard key={property._id} property={property} priority={index < 4} />
              ))}
            </div>
          )}

          {!loading && totalPages > 1 && (
            <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Pages">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page === 1}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 hover:bg-white/5 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => goToPage(n)}
                  aria-current={n === page ? 'page' : undefined}
                  className={`h-10 min-w-10 rounded-lg px-3 text-sm ${
                    n === page ? 'bg-yellow-400 font-semibold text-black' : 'border border-white/15 hover:bg-white/5'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                onClick={() => goToPage(page + 1)}
                disabled={page === totalPages}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 hover:bg-white/5 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </nav>
          )}
        </section>
      </main>
    </div>
  );
}
