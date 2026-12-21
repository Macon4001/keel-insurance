import { describe, expect, it } from 'vitest';
import { formatDayMonth, formatMoneyExact, nextPaymentDate, ordinal, paymentDay } from './billing';

describe('billing', () => {
  it('shows the amount due today with pence', () => {
    expect(formatMoneyExact(82_00)).toBe('£82.00');
    expect(formatMoneyExact(65_00)).toBe('£65.00');
  });

  it('writes ordinals', () => {
    expect([1, 2, 3, 4, 7, 11, 12, 13, 21, 22, 23, 31].map(ordinal)).toEqual([
      '1st',
      '2nd',
      '3rd',
      '4th',
      '7th',
      '11th',
      '12th',
      '13th',
      '21st',
      '22nd',
      '23rd',
      '31st',
    ]);
  });

  it('takes monthly payments on the day the cover starts', () => {
    expect(paymentDay('2026-12-07')).toBe('7th');
  });

  it('takes the second payment a month after the start', () => {
    expect(nextPaymentDate('2026-12-07')).toBe('2027-01-07');
    expect(formatDayMonth(nextPaymentDate('2026-12-07'))).toBe('7 January');
  });

  it('moves a payment to the end of a shorter month', () => {
    expect(nextPaymentDate('2027-01-31')).toBe('2027-02-28');
    expect(nextPaymentDate('2027-08-31')).toBe('2027-09-30');
  });
});
