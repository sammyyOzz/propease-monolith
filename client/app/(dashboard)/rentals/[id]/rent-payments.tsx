'use client';

import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatDate, formatKobo } from '@/lib/format';
import { Invoice, PaymentFrequency, RentQuote } from '@/types/payment';
import { PAYMENT_FREQUENCY_LABELS } from '@/constants/payment';
import StatusBadge from '@/components/status-badge';
import { Button } from '@/components/ui/button';

/** Tenant view of rent: choose a payment plan for the next period and pay installments. */
export default function RentPayments({ tenancyId }: { tenancyId: string }) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [plans, setPlans] = useState<{ frequencies: PaymentFrequency[]; installmentInterestPercent: number } | null>(null);
  const [frequency, setFrequency] = useState<PaymentFrequency>('full');
  const [quote, setQuote] = useState<RentQuote | null>(null);
  const [quoteMessage, setQuoteMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // Bumped after creating a plan, so the next period gets re-priced
  const [planVersion, setPlanVersion] = useState(0);

  const fetchInvoices = useCallback(async () => {
    try {
      const response = await api.get<{ data: { invoices: Invoice[] } }>(
        urlBuilder.payments.myInvoices({ tenancyId })
      );
      setInvoices(response.data.invoices);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load rent invoices'));
    }
  }, [tenancyId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    fetchInvoices();
    api
      .get<{ data: { frequencies: PaymentFrequency[]; installmentInterestPercent: number } }>(urlBuilder.payments.plans())
      .then((response) => setPlans(response.data))
      .catch(() => setPlans(null));
  }, [fetchInvoices]);

  // Price the next rent period whenever the chosen plan changes or a plan is created
  useEffect(() => {
    api
      .get<{ data: { quote: RentQuote } }>(urlBuilder.payments.quote({ tenancyId, frequency }))
      .then((response) => {
        setQuote(response.data.quote);
        setQuoteMessage('');
      })
      .catch((err) => {
        setQuote(null);
        setQuoteMessage(getErrorMessage(err, 'Unable to price the next rent period'));
      });
  }, [tenancyId, frequency, planVersion]);

  // Earliest unpaid installment across all invoices
  const nextDue = invoices
    .flatMap((invoice) =>
      invoice.installments
        .filter((installment) => installment.status === 'pending')
        .map((installment) => ({
          amount: installment.amount,
          dueDate: installment.dueDate,
          label: invoice.type === 'charge' ? invoice.description : `Rent installment ${installment.sequence}`,
          overdue: new Date(installment.dueDate) < new Date(),
        }))
    )
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];

  const handleCreatePlan = async () => {
    setBusy(true);
    setError('');
    try {
      await api.post(urlBuilder.payments.createInvoice(), { tenancyId, frequency });
      await fetchInvoices();
      setPlanVersion((v) => v + 1);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create payment plan'));
    } finally {
      setBusy(false);
    }
  };

  const handlePay = async (invoiceId: string, installmentId: string) => {
    setBusy(true);
    setError('');
    try {
      const response = await api.post<{ data: { authorizationUrl: string } }>(
        urlBuilder.payments.pay(invoiceId, installmentId),
        {}
      );
      // Paystack checkout; it redirects back to /payments/callback
      window.location.assign(response.data.authorizationUrl);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to start payment'));
      setBusy(false);
    }
  };

  return (
    <div className="bg-black rounded-lg border border-white/10 p-6 mt-6">
      <h2 className="text-lg font-semibold text-white mb-4">Rent</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}

      {nextDue && (
        <div
          className={`mb-6 rounded-lg border p-4 ${
            nextDue.overdue ? 'border-red-500/50 bg-red-500/10' : 'border-yellow-400/30 bg-yellow-400/5'
          }`}
        >
          <p className="text-sm text-gray-400">{nextDue.overdue ? 'Overdue payment' : 'Next payment'}</p>
          <p className="text-2xl font-semibold text-white">{formatKobo(nextDue.amount)}</p>
          <p className="text-sm text-gray-300">
            {nextDue.overdue ? 'Was due' : 'Due'} {formatDate(nextDue.dueDate)} · {nextDue.label}
          </p>
        </div>
      )}

      {invoices.map((invoice) => {
        const nextDue = invoice.installments.find((i) => i.status === 'pending');
        return (
          <div key={invoice._id} className="mb-6 border border-white/10 rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <p className="text-white font-medium">
                  {invoice.type === 'charge'
                    ? invoice.description
                    : `${formatDate(invoice.periodStart!)} – ${formatDate(invoice.periodEnd!)}`}
                </p>
                <p className="text-gray-400 text-sm">
                  {invoice.type === 'charge' ? 'One-off charge' : PAYMENT_FREQUENCY_LABELS[invoice.frequency!]} · Paid{' '}
                  {formatKobo(invoice.amountPaid)} of {formatKobo(invoice.totalAmount)}
                  {invoice.serviceChargeAmount > 0 && ` · includes ${formatKobo(invoice.serviceChargeAmount)} service charge`}
                  {invoice.interestAmount > 0 &&
                    ` · includes ${invoice.interestPercent}% installment interest of ${formatKobo(invoice.interestAmount)}`}
                </p>
              </div>
              <StatusBadge status={invoice.status} />
            </div>
            <table className="w-full text-sm stack-sm">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="text-left py-2">#</th>
                  <th className="text-left py-2">Due</th>
                  <th className="text-left py-2">Amount</th>
                  <th className="text-left py-2">Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {invoice.installments.map((installment) => (
                  <tr key={installment._id} className="border-b border-white/5 last:border-b-0">
                    <td data-label="Installment" className="py-2 text-gray-300">{installment.sequence}</td>
                    <td data-label="Due" className="py-2 text-gray-300">{formatDate(installment.dueDate)}</td>
                    <td data-label="Amount" className="py-2 text-white">{formatKobo(installment.amount)}</td>
                    <td data-label="Status" className="py-2">
                      <StatusBadge status={installment.status} />
                    </td>
                    <td className="py-2 text-right max-lg:text-left">
                      {nextDue?._id === installment._id && (
                        <Button size="sm" disabled={busy} onClick={() => handlePay(invoice._id, installment._id)}>
                          Pay now
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}

      {/* Plan for the next uninvoiced period */}
      {quote ? (
        <div className="border border-yellow-400/30 rounded-lg p-4">
          <p className="text-white font-medium mb-1">
            {invoices.length === 0 ? 'Choose how to pay your rent' : 'Next rent period'}:{' '}
            {formatDate(quote.periodStart)} – {formatDate(quote.periodEnd)}
          </p>
          <p className="text-gray-400 text-sm mb-4">
            Rent {formatKobo(quote.rentAmount)}
            {quote.serviceChargeAmount > 0 && ` + service charge ${formatKobo(quote.serviceChargeAmount)}`}
            {plans && plans.installmentInterestPercent > 0 &&
              ` · Installment plans add ${plans.installmentInterestPercent}% interest`}
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            {(plans?.frequencies ?? ['full']).map((option) => (
              <button
                key={option}
                onClick={() => setFrequency(option)}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  frequency === option ? 'bg-yellow-400 text-black font-medium' : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {PAYMENT_FREQUENCY_LABELS[option]}
              </button>
            ))}
          </div>
          <p className="text-gray-300 text-sm mb-2">
            {quote.installments.length} payment{quote.installments.length > 1 ? 's' : ''}, total{' '}
            <span className="text-white font-medium">{formatKobo(quote.totalAmount)}</span>
            {quote.interestAmount > 0 && ` (includes ${formatKobo(quote.interestAmount)} interest)`}
          </p>
          <ul className="text-sm text-gray-400 mb-4 space-y-1">
            {quote.installments.map((installment) => (
              <li key={installment.sequence}>
                {formatDate(installment.dueDate)} — {formatKobo(installment.amount)}
              </li>
            ))}
          </ul>
          <Button disabled={busy} onClick={handleCreatePlan}>
            Confirm payment plan
          </Button>
        </div>
      ) : (
        quoteMessage && invoices.length === 0 && <p className="text-gray-400 text-sm">{quoteMessage}</p>
      )}
    </div>
  );
}
