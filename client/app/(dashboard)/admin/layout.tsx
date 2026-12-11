'use client';

import { useAuth } from '@/lib/auth';

/** Every /admin page is for PropEase admins only. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user?.role !== 'admin') {
    return <p className="p-4 sm:p-6 lg:p-8 text-gray-400">You do not have access to this page.</p>;
  }

  return children;
}
