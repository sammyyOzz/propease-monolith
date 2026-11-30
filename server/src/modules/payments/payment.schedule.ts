/**
 * Pure rent-schedule maths. All money values are in kobo (integers) so that
 * amounts match what Paystack charges exactly.
 */

/** Number of installments a full 12-month period is split into. */
export const PAYMENT_PLANS = {
  full: 1,
  'bi-annual': 2,
  'every-4-months': 3,
  quarterly: 4,
  monthly: 12,
} as const;

export type PaymentFrequency = keyof typeof PAYMENT_PLANS;

export const PAYMENT_FREQUENCIES = Object.keys(PAYMENT_PLANS) as PaymentFrequency[];

export interface IScheduledInstallment {
  sequence: number;
  amount: number;
  dueDate: Date;
}

export interface IRentSchedule {
  rentAmount: number;
  serviceChargeAmount: number;
  interestAmount: number;
  totalAmount: number;
  installments: IScheduledInstallment[];
}

/** Add whole months in UTC, clamping to the last day of the target month (Jan 31 + 1 → Feb 28/29). */
export const addMonths = (date: Date, months: number): Date => {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + months;
  const lastDayOfTarget = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(
    Date.UTC(
      year,
      month,
      Math.min(date.getUTCDate(), lastDayOfTarget),
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
      date.getUTCMilliseconds(),
    ),
  );
};

/** Whole months from start to end, counting any part-month as a full month. */
export const monthsBetween = (start: Date, end: Date): number => {
  let months =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (end.getUTCMonth() - start.getUTCMonth());
  if (addMonths(start, months) > end) months -= 1;
  return addMonths(start, months) < end ? months + 1 : months;
};

/** The next 12-month rent period starting at `periodStart`, cut short by the lease end. */
export const getRentPeriod = (periodStart: Date, leaseEnd: Date) => {
  const fullYearEnd = addMonths(periodStart, 12);
  const periodEnd = fullYearEnd < leaseEnd ? fullYearEnd : leaseEnd;
  return { periodStart, periodEnd, periodMonths: monthsBetween(periodStart, periodEnd) };
};

export const buildRentSchedule = ({
  annualRent,
  periodStart,
  periodMonths,
  frequency,
  interestPercent,
  annualServiceCharge = 0,
}: {
  /** kobo */
  annualRent: number;
  /** kobo; facility-management charge, never subject to interest */
  annualServiceCharge?: number;
  periodStart: Date;
  periodMonths: number;
  frequency: PaymentFrequency;
  interestPercent: number;
}): IRentSchedule => {
  const rentAmount = Math.round((annualRent * periodMonths) / 12);
  const serviceChargeAmount = Math.round((annualServiceCharge * periodMonths) / 12);
  const intervalMonths = 12 / PAYMENT_PLANS[frequency];
  const count = Math.max(1, Math.ceil(periodMonths / intervalMonths));

  // Interest is only charged when the rent is actually spread over several payments
  const interestAmount = count > 1 ? Math.round((rentAmount * interestPercent) / 100) : 0;
  const totalAmount = rentAmount + serviceChargeAmount + interestAmount;
  const baseAmount = Math.floor(totalAmount / count);

  const installments = Array.from({ length: count }, (_, i) => ({
    sequence: i + 1,
    // The last installment absorbs any rounding remainder
    amount: i === count - 1 ? totalAmount - baseAmount * (count - 1) : baseAmount,
    dueDate: addMonths(periodStart, i * intervalMonths),
  }));

  return { rentAmount, serviceChargeAmount, interestAmount, totalAmount, installments };
};
