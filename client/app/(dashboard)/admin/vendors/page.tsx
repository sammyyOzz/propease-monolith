'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKobo } from '@/lib/format';
import { categoryLabel } from '@/constants/service';
import { Vendor, VendorPayment } from '@/types/service-request';
import StatusBadge from '@/components/status-badge';
import FilterChips from '@/components/filter-chips';
import MarkPaidDialog from '@/components/mark-paid-dialog';
import { Button } from '@/components/ui/button';
import VendorForm from './vendor-form';

const TABS = [
  { value: 'vendors', label: 'Vendors' },
  { value: 'payments', label: 'Payments' },
] as const;

const PAYMENT_FILTERS = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: '', label: 'All' },
];

export default function AdminVendorsPage() {
  const [tab, setTab] = useState<'vendors' | 'payments'>('vendors');
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [payments, setPayments] = useState<VendorPayment[]>([]);
  const [paymentStatus, setPaymentStatus] = useState('pending');
  const [error, setError] = useState('');
  // undefined = closed, null = adding, Vendor = editing
  const [editing, setEditing] = useState<Vendor | null | undefined>(undefined);
  const [paying, setPaying] = useState<VendorPayment | null>(null);

  const fetchVendors = useCallback(async () => {
    try {
      const response = await api.get<{ data: { vendors: Vendor[] } }>(urlBuilder.vendors.list());
      setVendors(response.data.vendors);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load vendors'));
    }
  }, []);

  const fetchPayments = useCallback(async () => {
    try {
      const response = await api.get<{ data: { data: VendorPayment[] } }>(
        urlBuilder.vendors.payments({ status: paymentStatus, limit: 100 })
      );
      setPayments(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load vendor payments'));
    }
  }, [paymentStatus]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on tab/filter change
    if (tab === 'vendors') fetchVendors();
    else fetchPayments();
  }, [tab, fetchVendors, fetchPayments]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Vendors</h1>
          <p className="text-gray-400 mt-1">Service providers for maintenance and facility jobs, and what we owe them</p>
        </div>
        {tab === 'vendors' && (
          <Button onClick={() => setEditing(null)}>
            <Plus className="w-4 h-4 mr-1" />
            Add vendor
          </Button>
        )}
      </div>

      <FilterChips options={[...TABS]} value={tab} onChange={setTab} />

      {error && <p className="text-red-500 mb-4">{error}</p>}

      {tab === 'vendors' ? (
        vendors.length === 0 ? (
          <p className="text-gray-400 py-8 text-center">No vendors yet.</p>
        ) : (
          <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
            <table className="w-full stack-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {['Vendor', 'Services', 'Bank details', 'Status', ''].map((h) => (
                    <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {vendors.map((vendor) => (
                  <tr key={vendor._id} className="border-b border-white/10 last:border-b-0">
                    <td className="py-3 px-4">
                      <p className="text-white">{vendor.name}</p>
                      <p className="text-gray-400 text-sm">
                        {[vendor.contactName, vendor.phone, vendor.email].filter(Boolean).join(' · ')}
                      </p>
                    </td>
                    <td data-label="Services" className="py-3 px-4 text-gray-300 text-sm">
                      {vendor.services.map(categoryLabel).join(', ') || '—'}
                    </td>
                    <td data-label="Bank details" className="py-3 px-4 text-gray-300 text-sm">
                      {vendor.accountNumber
                        ? `${vendor.bankName ?? ''} ${vendor.accountNumber} ${vendor.accountName ?? ''}`
                        : '—'}
                    </td>
                    <td data-label="Status" className="py-3 px-4">
                      <StatusBadge status={vendor.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="py-3 px-4 text-right max-lg:text-left">
                      <button
                        onClick={() => setEditing(vendor)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                        aria-label={`Edit ${vendor.name}`}
                      >
                        <Pencil size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <>
          <FilterChips options={PAYMENT_FILTERS} value={paymentStatus} onChange={setPaymentStatus} />
          {payments.length === 0 ? (
            <p className="text-gray-400 py-8 text-center">No vendor payments found.</p>
          ) : (
            <div className="bg-black border border-white/10 rounded-lg overflow-x-auto">
              <table className="w-full stack-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    {['Vendor', 'Job', 'Amount', 'Status', 'Reference', ''].map((h) => (
                      <th key={h} className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment._id} className="border-b border-white/10 last:border-b-0">
                      <td className="py-3 px-4">
                        <p className="text-white">{payment.vendor?.name}</p>
                        <p className="text-gray-400 text-sm">
                          {payment.vendor?.accountNumber
                            ? `${payment.vendor.bankName ?? ''} ${payment.vendor.accountNumber}`
                            : payment.vendor?.phone}
                        </p>
                      </td>
                      <td data-label="Job" className="py-3 px-4 text-gray-300">
                        {payment.serviceRequest?.title}
                        <span className="block text-xs text-gray-500">{payment.property?.title}</span>
                      </td>
                      <td data-label="Amount" className="py-3 px-4 text-white">{formatKobo(payment.amount)}</td>
                      <td data-label="Status" className="py-3 px-4">
                        <StatusBadge status={payment.status} />
                      </td>
                      <td data-label="Reference" className="py-3 px-4 text-gray-400 text-sm">
                        {payment.reference ? `${payment.reference} · ${formatDate(payment.paidAt!)}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right max-lg:text-left">
                        {payment.status === 'pending' && (
                          <Button size="sm" onClick={() => setPaying(payment)}>
                            Mark paid
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {editing !== undefined && (
        <VendorForm
          key={editing?._id ?? 'new'}
          vendor={editing}
          onClose={() => setEditing(undefined)}
          onSaved={fetchVendors}
        />
      )}

      <MarkPaidDialog
        open={!!paying}
        title="Mark Vendor Payment as Paid"
        description={paying ? `${formatKobo(paying.amount)} to ${paying.vendor?.name} for ${paying.serviceRequest?.title}` : ''}
        onClose={() => setPaying(null)}
        onSubmit={async (input) => {
          await api.post(urlBuilder.vendors.markPaymentPaid(paying!._id), input);
          await fetchPayments();
        }}
      />
    </div>
  );
}
