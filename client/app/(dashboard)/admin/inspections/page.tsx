'use client';

import InspectionsTable from '../../_components/inspections-table';

export default function AdminInspectionsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Inspections</h1>
        <p className="text-gray-400 mt-1">Schedule visits and send landlords their reports</p>
      </div>
      <InspectionsTable isAdmin />
    </div>
  );
}
