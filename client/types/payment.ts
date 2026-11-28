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
  tenant: string;
  periodStart: string;
  periodEnd: string;
  frequency: PaymentFrequency;
  interestPercent: number;
  rentAmount: number;
  interestAmount: number;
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
  amount: number;
  periodStart: string;
  periodEnd: string;
  status: 'pending' | 'paid';
  paidAt?: string;
  reference?: string;
  note?: string;
}
