export type PaymentFrequency = 'full' | 'bi-annual' | 'every-4-months' | 'quarterly' | 'monthly';

/** All amounts are in kobo. */
export interface Installment {
  _id: string;
  sequence: number;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid';
  paidAt?: string;
  reference?: string;
}

export interface Invoice {
  _id: string;
  /** rent: a tenancy period on a plan; charge: a one-off bill (e.g. a repair) */
  type: 'rent' | 'charge';
  tenant: string;
  periodStart?: string;
  periodEnd?: string;
  frequency?: PaymentFrequency;
  interestPercent: number;
  rentAmount: number;
  serviceChargeAmount: number;
  interestAmount: number;
  description?: string;
  totalAmount: number;
  amountPaid: number;
  installments: Installment[];
  status: 'unpaid' | 'partially_paid' | 'paid';
}

export interface RentQuote {
  periodStart: string;
  periodEnd: string;
  periodMonths: number;
  frequency: PaymentFrequency;
  interestPercent: number;
  rentAmount: number;
  serviceChargeAmount: number;
  interestAmount: number;
  totalAmount: number;
  installments: Omit<Installment, '_id' | 'status'>[];
}

export interface Payout {
  _id: string;
  invoice: string;
  landlord: { _id: string; firstName: string; lastName: string; email: string };
  property: { _id: string; title: string };
  unit: { _id: string; name: string };
  tenant: { _id: string; firstName: string; lastName: string };
  /** Period rent before deductions */
  amount: number;
  deductions: { expense: string; amount: number; description: string }[];
  periodStart: string;
  periodEnd: string;
  status: 'pending' | 'paid';
  paidAt?: string;
  reference?: string;
  note?: string;
}

/** What's left to pay the landlord after deductions (kobo). Mirrors the server's getNetAmount. */
export const getNetAmount = (payout: Pick<Payout, 'amount' | 'deductions'>) =>
  payout.amount - payout.deductions.reduce((total, d) => total + d.amount, 0);
