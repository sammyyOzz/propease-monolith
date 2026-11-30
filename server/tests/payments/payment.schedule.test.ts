import {
  addMonths,
  buildRentSchedule,
  getRentPeriod,
  monthsBetween,
} from '../../src/modules/payments/payment.schedule';

const d = (iso: string) => new Date(`${iso}T00:00:00.000Z`);
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe('addMonths', () => {
  it('clamps to the end of shorter months', () => {
    expect(addMonths(d('2027-01-31'), 1)).toEqual(d('2027-02-28'));
    expect(addMonths(d('2028-01-31'), 1)).toEqual(d('2028-02-29'));
  });

  it('rolls over years', () => {
    expect(addMonths(d('2027-11-15'), 3)).toEqual(d('2028-02-15'));
  });
});

describe('monthsBetween', () => {
  it('counts whole months', () => {
    expect(monthsBetween(d('2027-01-01'), d('2028-01-01'))).toBe(12);
  });

  it('rounds part-months up', () => {
    expect(monthsBetween(d('2027-01-01'), d('2027-06-15'))).toBe(6);
    expect(monthsBetween(d('2027-01-01'), d('2027-12-31'))).toBe(12);
  });
});

describe('getRentPeriod', () => {
  it('is 12 months when the lease runs longer', () => {
    expect(getRentPeriod(d('2027-01-01'), d('2029-01-01'))).toEqual({
      periodStart: d('2027-01-01'),
      periodEnd: d('2028-01-01'),
      periodMonths: 12,
    });
  });

  it('is cut short by the lease end', () => {
    expect(getRentPeriod(d('2027-01-01'), d('2027-07-01'))).toEqual({
      periodStart: d('2027-01-01'),
      periodEnd: d('2027-07-01'),
      periodMonths: 6,
    });
  });
});

describe('buildRentSchedule', () => {
  const annualRent = 1_200_000_00; // ₦1.2m in kobo
  const base = { annualRent, periodStart: d('2027-01-01'), periodMonths: 12, interestPercent: 10 };

  it('charges no interest for a one-time payment', () => {
    const schedule = buildRentSchedule({ ...base, frequency: 'full' });
    expect(schedule).toMatchObject({
      rentAmount: annualRent,
      interestAmount: 0,
      totalAmount: annualRent,
    });
    expect(schedule.installments).toEqual([
      { sequence: 1, amount: annualRent, dueDate: d('2027-01-01') },
    ]);
  });

  it.each([
    ['bi-annual', 2, 6],
    ['every-4-months', 3, 4],
    ['quarterly', 4, 3],
    ['monthly', 12, 1],
  ] as const)(
    '%s: %i installments %i months apart, flat interest split evenly',
    (frequency, count, gap) => {
      const schedule = buildRentSchedule({ ...base, frequency });
      expect(schedule.interestAmount).toBe(120_000_00);
      expect(schedule.totalAmount).toBe(1_320_000_00);
      expect(schedule.installments).toHaveLength(count);
      expect(sum(schedule.installments.map((i) => i.amount))).toBe(schedule.totalAmount);
      schedule.installments.forEach((installment, i) => {
        expect(installment.sequence).toBe(i + 1);
        expect(installment.dueDate).toEqual(addMonths(d('2027-01-01'), i * gap));
      });
    },
  );

  it('puts the rounding remainder on the last installment', () => {
    const schedule = buildRentSchedule({
      ...base,
      annualRent: 100_000_01,
      frequency: 'every-4-months',
      interestPercent: 0,
    });
    const amounts = schedule.installments.map((i) => i.amount);
    expect(amounts).toEqual([33_333_33, 33_333_33, 33_333_35]);
    expect(sum(amounts)).toBe(100_000_01);
  });

  it('prorates a short final period and fits the installments into it', () => {
    const schedule = buildRentSchedule({ ...base, periodMonths: 6, frequency: 'quarterly' });
    expect(schedule.rentAmount).toBe(600_000_00);
    expect(schedule.installments.map((i) => i.dueDate)).toEqual([d('2027-01-01'), d('2027-04-01')]);
  });

  it('adds the service charge without charging interest on it', () => {
    const schedule = buildRentSchedule({
      ...base,
      frequency: 'quarterly',
      annualServiceCharge: 100_000_00,
    });
    expect(schedule.serviceChargeAmount).toBe(100_000_00);
    expect(schedule.interestAmount).toBe(120_000_00);
    expect(schedule.totalAmount).toBe(1_420_000_00);
    expect(sum(schedule.installments.map((i) => i.amount))).toBe(1_420_000_00);
  });

  it('prorates the service charge with the period', () => {
    const schedule = buildRentSchedule({
      ...base,
      periodMonths: 6,
      frequency: 'full',
      annualServiceCharge: 100_000_00,
    });
    expect(schedule.serviceChargeAmount).toBe(50_000_00);
    expect(schedule.totalAmount).toBe(650_000_00);
  });

  it('drops the interest when a short period leaves a single payment', () => {
    const schedule = buildRentSchedule({ ...base, periodMonths: 4, frequency: 'bi-annual' });
    expect(schedule.installments).toHaveLength(1);
    expect(schedule.interestAmount).toBe(0);
    expect(schedule.totalAmount).toBe(400_000_00);
  });
});
