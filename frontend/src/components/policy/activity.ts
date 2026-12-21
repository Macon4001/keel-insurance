import { formatMoney, formatShortDate } from '@/lib/format';
import type { Journey } from '@/journey/types';

export type ActivityEvent = { id: string; title: string; detail: string };

/**
 * The policy's recent activity, newest first, built only from what the journey recorded: the
 * payment, the policy starting, and the last quote update if the price was recalculated.
 *
 * Quotes saved before updates were timestamped fall back to the payment date: the price was
 * updated on the way to paying, so that is the day it changed.
 */
export function policyActivity(j: Pick<Journey, 'payment' | 'policy' | 'quote'>, today: string): ActivityEvent[] {
  const events: ActivityEvent[] = [];
  const { payment, policy, quote } = j;

  if (payment?.status === 'succeeded' && payment.amountPence !== undefined && payment.paidAt) {
    const card = payment.cardLast4 ? ` · card ending ${payment.cardLast4}` : '';
    events.push({
      id: 'payment',
      title: `Payment of ${formatMoney(payment.amountPence)} taken`,
      detail: `${formatShortDate(payment.paidAt)}${card}`,
    });
  }

  if (policy) {
    const started = policy.coverStart.slice(0, 10) <= today.slice(0, 10);
    events.push(
      started
        ? { id: 'policy', title: 'Policy started', detail: `${formatShortDate(policy.coverStart)} · ${policy.reference}` }
        : {
            id: 'policy',
            title: `Policy issued, cover starts ${formatShortDate(policy.coverStart)}`,
            detail: `${formatShortDate(policy.issuedAt)} · ${policy.reference}`,
          },
    );
  }

  if (
    quote?.previousEmployees !== undefined &&
    quote.previousMonthlyPence !== undefined &&
    quote.monthlyPence !== undefined &&
    quote.previousEmployees !== quote.employees
  ) {
    const diff = quote.monthlyPence - quote.previousMonthlyPence;
    const change = diff === 0 ? 'No change to your price' : `${diff > 0 ? '+' : '−'}${formatMoney(Math.abs(diff))} a month`;
    const when = quote.updatedAt ?? payment?.paidAt;
    events.push({
      id: 'quote',
      title: `Quote updated: ${quote.previousEmployees} to ${quote.employees} employees`,
      detail: when ? `${formatShortDate(when)} · ${change}` : change,
    });
  }

  return events;
}

/** "Alex Morgan" → "Alex". Empty when no name was given. */
export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? '';
}

/** "Good morning" before noon, "Good afternoon" until 6pm, then "Good evening". */
export function greetingFor(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
