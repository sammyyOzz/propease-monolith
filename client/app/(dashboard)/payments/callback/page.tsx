'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api, { getErrorMessage } from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { formatKobo } from '@/lib/format';
import { Invoice } from '@/types/payment';

interface VerifyResult {
  payment: { status: 'initialized' | 'success' | 'failed'; amount: number };
  invoice: Invoice;
}

/** Paystack redirects here (?reference=...) after checkout. */
export default function PaymentCallbackPage() {
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const reference = new URLSearchParams(window.location.search).get('reference');
    if (!reference) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once on mount
      setError('Missing payment reference');
      return;
    }

    api
      .get<{ data: VerifyResult }>(urlBuilder.payments.verify(reference))
      .then((response) => setResult(response.data))
      .catch((err) => setError(getErrorMessage(err, 'Could not confirm your payment')));
  }, []);

  const status = result?.payment.status;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-xl">
      <h1 className="text-2xl font-bold text-white mb-4">Payment</h1>

      {!result && !error && <p className="text-gray-400">Confirming your payment...</p>}

      {error && <p className="text-red-500">{error}</p>}

      {status === 'success' && (
        <p className="text-green-400">
          Payment of {formatKobo(result!.payment.amount)} received. Thank you!
        </p>
      )}
      {status === 'failed' && <p className="text-red-500">Your payment was not completed. You can try again.</p>}
      {status === 'initialized' && (
        <p className="text-yellow-400">
          Your payment is still being processed. Check your rental page again shortly.
        </p>
      )}

      {result?.invoice && (
        <Link
          href={`/rentals/${result.invoice.tenant}`}
          className="inline-block mt-6 text-yellow-400 hover:text-yellow-300"
        >
          Back to my rental
        </Link>
      )}
    </div>
  );
}
