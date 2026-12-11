'use client';

import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ServiceRequestForm from '../../_components/service-request-form';
import ServiceRequestsTable from '../../_components/service-requests-table';
import DocumentsSection from '../../_components/documents-section';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatLocation } from '@/lib/format';
import { Tenancy } from '@/types/tenancy';
import MediaGallery from '@/components/media-gallery';
import { previewFromMedia } from '@/components/media-picker';
import RentPayments from './rent-payments';
import PaymentHistory from './payment-history';

/** Tenant sub-dashboard for one tenancy. */
export default function RentalPage() {
  const params = useParams();
  const id = params.id as string;
  const [tenancy, setTenancy] = useState<Tenancy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestsVersion, setRequestsVersion] = useState(0);

  useEffect(() => {
    api
      .get<{ data: { tenancy: Tenancy } }>(urlBuilder.tenants.mineById(id))
      .then((response) => setTenancy(response.data.tenancy))
      .catch((err) => setError(getErrorMessage(err, 'Failed to load tenancy')))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
        <p className="mt-4 text-gray-400">Loading tenancy...</p>
      </div>
    );
  }

  if (!tenancy) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 text-center py-12">
        <p className="text-gray-400 text-lg">{error || 'Tenancy not found.'}</p>
        <Link href="/dashboard" className="text-yellow-400 hover:text-yellow-300 mt-4 inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const details = [
    { label: 'Unit', value: tenancy.unit?.name },
    { label: 'Floor', value: tenancy.unit?.floor || '—' },
    {
      label: 'Location',
      value: formatLocation(tenancy.property?.lga, tenancy.property?.state, tenancy.property?.country),
    },
    { label: 'Lease Start', value: formatDate(tenancy.leaseStartDate) },
    { label: 'Lease End', value: formatDate(tenancy.leaseEndDate) },
    { label: 'Move-in Date', value: formatDate(tenancy.moveInDate) },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center text-gray-400 hover:text-white transition-colors mb-4"
      >
        <ArrowLeft size={16} className="mr-2" />
        Back to Dashboard
      </Link>
      <h1 className="text-2xl font-bold text-white mb-6">{tenancy.property?.title}</h1>

      <div className="bg-black rounded-lg border border-white/10 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Tenancy Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {details.map((detail) => (
            <div key={detail.label}>
              <h3 className="text-gray-400 text-sm mb-1">{detail.label}</h3>
              <p className="text-white">{detail.value}</p>
            </div>
          ))}
        </div>
        {tenancy.unit?.description && <p className="text-gray-300 mt-6">{tenancy.unit.description}</p>}
        <MediaGallery items={(tenancy.unit?.media ?? []).map(previewFromMedia)} />
      </div>

      <RentPayments tenancyId={tenancy._id} />
      <PaymentHistory tenancyId={tenancy._id} />

      <div className="bg-black rounded-lg border border-white/10 p-6 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Maintenance & Services</h2>
          <Button size="sm" onClick={() => setShowRequestForm(true)}>
            <Plus className="w-4 h-4 mr-1" />
            New request
          </Button>
        </div>
        <ServiceRequestsTable mode="mine" tenancyId={tenancy._id} refreshKey={requestsVersion} />
      </div>

      <div className="bg-black rounded-lg border border-white/10 p-6 mt-6">
        <DocumentsSection tenancyId={tenancy._id} />
      </div>

      <ServiceRequestForm
        open={showRequestForm}
        onClose={() => setShowRequestForm(false)}
        onCreated={() => setRequestsVersion((v) => v + 1)}
        tenancyId={tenancy._id}
      />
    </div>
  );
}
