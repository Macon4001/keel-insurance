import { describe, expect, it } from 'vitest';
import { formatLimit, formatMoney, formatShortDate } from './format';

describe('formatLimit', () => {
  it('shortens whole millions', () => {
    expect(formatLimit(1_000_000_00)).toBe('£1m');
    expect(formatLimit(5_000_000_00)).toBe('£5m');
  });

  it('writes anything else in full', () => {
    expect(formatLimit(15_000_00)).toBe('£15,000');
    expect(formatLimit(1_500_000_00)).toBe(formatMoney(1_500_000_00));
  });
});

describe('formatShortDate', () => {
  it('writes the month short', () => {
    expect(formatShortDate('2026-12-07')).toBe('7 Dec 2026');
    expect(formatShortDate('2027-12-06')).toBe('6 Dec 2027');
  });
});
