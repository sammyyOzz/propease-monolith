'use client';

import ApplicationsTable from '../../_components/applications-table';

export default function AdminApplicationsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Applications</h1>
        <p className="text-gray-400 mt-1">Review rental applications across all properties</p>
      </div>
      <ApplicationsTable canReview />
    </div>
  );
}
