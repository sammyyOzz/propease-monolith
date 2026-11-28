import { PaymentFrequency } from '@/types/payment';

export const PAYMENT_FREQUENCY_LABELS: Record<PaymentFrequency, string> = {
  full: 'One-time payment',
  'bi-annual': 'Every 6 months',
  'every-4-months': 'Every 4 months',
  quarterly: 'Quarterly',
  monthly: 'Monthly',
};
