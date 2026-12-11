'use client';

import ServiceRequestsTable from '../../_components/service-requests-table';

export default function AdminServiceRequestsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Service Requests</h1>
        <p className="text-gray-400 mt-1">Maintenance and facility jobs across all properties</p>
      </div>
      <ServiceRequestsTable mode="all" isAdmin />
    </div>
  );
}
