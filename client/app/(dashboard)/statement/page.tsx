'use client';

import { useState } from 'react';
import StatementView from '../_components/statement-view';

/**
 * Income & expenditure across all of a landlord's properties: their own, or
 * any landlord's for admins via ?landlordId= (linked from Payouts).
 */
export default function StatementPage() {
  const [landlordId] = useState(() =>
    typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('landlordId')
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Income & Expenditure Statement</h1>
        <p className="text-gray-400 mt-1">
          Income is the rent owed for each period. Expenditure is repair costs paid by the landlord.
        </p>
      </div>
      <StatementView landlordId={landlordId ?? undefined} />
    </div>
  );
}
