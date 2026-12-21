import { addDays } from '@/lib/format';

const DAY_MS = 86_400_000;

/** Whole days from one ISO date to another, in UTC. */
function daysBetween(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso.slice(0, 10)}T00:00:00Z`);
  const to = Date.parse(`${toIso.slice(0, 10)}T00:00:00Z`);
  return Math.round((to - from) / DAY_MS);
}

/**
 * The customer's real calendar date, as YYYY-MM-DD on their own clock, but never earlier than
 * `floor`. The policy dashboard counts its days from this, while the quote keeps the demo's fixed
 * date: so a policy bought in the story on 7 Dec reads "Day 15" when opened on 21 Dec.
 */
export function calendarToday(floor: string, now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const local = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  return local > floor ? local : floor;
}

export type CoverProgress = {
  /** Day 1 is the day cover starts. 0 before cover starts. */
  day: number;
  totalDays: number;
  daysLeft: number;
  /** How far through the year, 0 to 100, for the waterline. */
  percent: number;
};

/**
 * Where today sits in the policy year: "Day 1 of 365", "364 days of cover left". Clamped, so a
 * date before cover starts reads day 0 and a date after it ends reads the last day.
 */
export function coverProgress(coverStart: string, coverEnd: string, today: string): CoverProgress {
  const totalDays = daysBetween(coverStart, coverEnd) + 1;
  const day = Math.min(Math.max(daysBetween(coverStart, today) + 1, 0), totalDays);
  return { day, totalDays, daysLeft: totalDays - day, percent: (day / totalDays) * 100 };
}

/** Adds calendar months, keeping the day of the month where it can (31 Jan + 1 month → 28 Feb). */
export function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

/**
 * The next monthly payment: the first payment is taken when the customer buys, then one on the
 * same day each month after cover starts. The first such date after today.
 */
export function nextPaymentDate(coverStart: string, today: string): string {
  let months = 1;
  while (addMonths(coverStart, months) <= today.slice(0, 10)) months += 1;
  return addMonths(coverStart, months);
}

/** The policy renews the day after cover ends. */
export function renewalDate(coverEnd: string): string {
  return addDays(coverEnd.slice(0, 10), 1);
}
