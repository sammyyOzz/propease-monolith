/** All money values are in kobo. */
export interface LandlordSummary {
  properties: number;
  units: { total: number; occupied: number; vacant: number };
  rent: { rentDue: number; paidOut: number; pendingPayout: number; pendingPayoutCount: number };
  maintenanceExpenses: number;
  inspections: {
    open: number;
    recent: {
      _id: string;
      property: { title: string };
      unit?: { name: string };
      report: { condition: string; summary: string; submittedAt: string };
    }[];
  };
  documents: number;
}

export interface StatementLine {
  date: string;
  kind: 'income' | 'expense';
  description: string;
  property: string;
  amount: number;
  payoutStatus?: 'pending' | 'paid';
}

export interface Statement {
  lines: StatementLine[];
  totals: { income: number; expenditure: number; net: number };
}

export interface AdminOverview {
  queues: {
    newProperties: number;
    pendingApplications: number;
    screeningsInProgress: number;
    openServiceRequests: number;
    inspectionsToSchedule: number;
    inspectionsScheduled: number;
    tenantsWithoutAccounts: number;
  };
  finances: {
    collected: number;
    collectedThisMonth: number;
    paidToLandlords: number;
    owedToLandlords: number;
    paidToVendors: number;
    owedToVendors: number;
    overdueRent: number;
    overdueInstallments: number;
  };
  units: { total: number; occupied: number; vacant: number };
  recentProperties: {
    _id: string;
    title: string;
    state?: string;
    lga?: string;
    usage?: string;
    totalUnits?: number;
    createdAt: string;
    owner: { firstName: string; lastName: string; email: string };
  }[];
}

export interface OverdueInstallment {
  invoice: string;
  type: 'rent' | 'charge';
  description?: string;
  amount: number;
  dueDate: string;
  sequence: number;
  tenant: { _id: string; firstName: string; lastName: string; phone: string; email: string };
  property: { _id: string; title: string };
  unit: { _id: string; name: string };
}

export interface PaymentReceipt {
  reference: string;
  amount: number;
  paidAt: string;
  channel?: string;
  invoiceType: 'rent' | 'charge';
  description: string;
}
