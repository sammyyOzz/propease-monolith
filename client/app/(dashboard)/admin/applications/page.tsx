'use client';

import { useAuth } from '@/lib/auth';
import ApplicationsTable from '../../_components/applications-table';

export default function AdminApplicationsPage() {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (user?.role !== 'admin') {
    return <p className="p-8 text-gray-400">You do not have access to this page.</p>;
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Applications</h1>
        <p className="text-gray-400 mt-1">Review rental applications across all properties</p>
      </div>
      <ApplicationsTable canReview />
    </div>
  );
}
