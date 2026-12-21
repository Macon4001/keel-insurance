import { describe, expect, it } from 'vitest';
import { CHECKOUT, TODAY } from '@/data/fixtures';
import type { Payment, Policy, Quote } from '@/journey/types';
import { firstName, greetingFor, policyActivity } from './activity';
import { addMonths, calendarToday, coverProgress, nextPaymentDate, renewalDate } from './policy-dates';

const policy: Policy = {
  reference: CHECKOUT.policyReference,
  status: 'active',
  paymentId: 'pay-1',
  quoteId: 'q-1',
  quoteVersion: 2,
  employees: 4,
  monthlyPence: 82_00,
  coverStart: CHECKOUT.coverStart,
  coverEnd: CHECKOUT.coverEnd,
  issuedAt: `${TODAY}T10:15:00.000Z`,
};

const payment: Payment = {
  idempotencyKey: 'k',
  quoteId: 'q-1',
  quoteVersion: 2,
  status: 'succeeded',
  paymentId: 'pay-1',
  amountPence: 82_00,
  cardLast4: '4242',
  paidAt: `${TODAY}T10:14:59.000Z`,
};

const quote: Quote = {
  id: 'q-1',
  version: 2,
  employees: 4,
  monthlyPence: 82_00,
  previousMonthlyPence: 65_00,
  previousEmployees: 2,
  status: 'ready',
};

describe('coverProgress', () => {
  it('counts the day cover starts as day 1 of 365', () => {
    expect(coverProgress(CHECKOUT.coverStart, CHECKOUT.coverEnd, TODAY)).toMatchObject({ day: 1, totalDays: 365, daysLeft: 364 });
  });

  it('matches the design on day 15', () => {
    expect(coverProgress('2026-12-07', '2027-12-06', '2026-12-21')).toMatchObject({ day: 15, daysLeft: 350 });
  });

  it('clamps before the start and after the end', () => {
    expect(coverProgress('2026-12-07', '2027-12-06', '2026-12-01').day).toBe(0);
    expect(coverProgress('2026-12-07', '2027-12-06', '2028-01-01')).toMatchObject({ day: 365, daysLeft: 0, percent: 100 });
  });

  it('accepts full timestamps', () => {
    expect(coverProgress('2026-12-07', '2027-12-06', '2026-12-08T23:59:00Z').day).toBe(2);
  });
});

describe('calendarToday', () => {
  it("is the customer's own calendar date", () => {
    expect(calendarToday('2026-12-07', new Date(2026, 11, 21, 9, 30))).toBe('2026-12-21');
  });

  it('uses the local date late in the evening, not the UTC one', () => {
    expect(calendarToday('2026-12-07', new Date(2026, 11, 21, 23, 59))).toBe('2026-12-21');
  });

  it('never goes earlier than the floor', () => {
    expect(calendarToday('2026-12-07', new Date(2026, 10, 30))).toBe('2026-12-07');
  });
});

describe('payment and renewal dates', () => {
  it('next payment is a month after cover starts', () => {
    expect(nextPaymentDate(CHECKOUT.coverStart, TODAY)).toBe('2027-01-07');
  });

  it('moves on once a payment date has passed', () => {
    expect(nextPaymentDate('2026-12-07', '2027-01-07')).toBe('2027-02-07');
  });

  it('keeps month ends inside the month', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonths('2026-12-07', 1)).toBe('2027-01-07');
  });

  it('renews the day after cover ends', () => {
    expect(renewalDate(CHECKOUT.coverEnd)).toBe('2027-12-07');
  });
});

describe('policyActivity', () => {
  it('lists the payment, the policy and the quote update, from the journey', () => {
    expect(policyActivity({ payment, policy, quote }, TODAY)).toEqual([
      { id: 'payment', title: 'Payment of £82 taken', detail: '7 Dec 2026 · card ending 4242' },
      { id: 'policy', title: 'Policy started', detail: '7 Dec 2026 · DEMO-WB-001' },
      { id: 'quote', title: 'Quote updated: 2 to 4 employees', detail: '7 Dec 2026 · +£17 a month' },
    ]);
  });

  it('dates the quote update from when it was recalculated', () => {
    const updated: Quote = { ...quote, updatedAt: '2026-12-06T16:20:00.000Z' };
    expect(policyActivity({ payment, policy, quote: updated }, TODAY)[2].detail).toBe('6 Dec 2026 · +£17 a month');
  });

  it('leaves out a quote that was never recalculated', () => {
    const first: Quote = { ...quote, version: 1, employees: 2, monthlyPence: 65_00, previousEmployees: undefined, previousMonthlyPence: undefined };
    expect(policyActivity({ payment, policy, quote: first }, TODAY).map((e) => e.id)).toEqual(['payment', 'policy']);
  });

  it('shows a fall in price', () => {
    const down: Quote = { ...quote, employees: 2, monthlyPence: 65_00, previousEmployees: 4, previousMonthlyPence: 82_00 };
    expect(policyActivity({ quote: down }, TODAY)[0].detail).toBe('−£17 a month');
  });

  it('says when cover has not started yet', () => {
    const later = { ...policy, coverStart: '2027-01-01', coverEnd: '2027-12-31' };
    expect(policyActivity({ policy: later }, TODAY)[0]).toEqual({
      id: 'policy',
      title: 'Policy issued, cover starts 1 Jan 2027',
      detail: '7 Dec 2026 · DEMO-WB-001',
    });
  });

  it('leaves out a payment that did not go through', () => {
    expect(policyActivity({ payment: { ...payment, status: 'failed' } }, TODAY)).toEqual([]);
  });
});

describe('firstName', () => {
  it('takes the first word', () => {
    expect(firstName('  Alex Morgan ')).toBe('Alex');
    expect(firstName('')).toBe('');
  });
});

describe('greetingFor', () => {
  it('follows the hour', () => {
    expect(greetingFor(8)).toBe('Good morning');
    expect(greetingFor(12)).toBe('Good afternoon');
    expect(greetingFor(18)).toBe('Good evening');
  });
});
