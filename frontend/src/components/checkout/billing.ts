/**
 * Monthly billing dates and amounts, for the checkout and confirmation pages. The first payment is
 * taken today; the rest fall on the same day of the month as the cover start.
 */

const exactPounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2 });

/** 8200 → "£82.00": always with pence, for the amount about to be charged. */
export function formatMoneyExact(pence: number): string {
  return exactPounds.format(pence / 100);
}

/** 1 → "1st", 2 → "2nd", 7 → "7th", 22 → "22nd". */
export function ordinal(n: number): string {
  const teen = n % 100 >= 11 && n % 100 <= 13;
  const suffix = teen ? 'th' : (({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th');
  return `${n}${suffix}`;
}

/** The day of the month monthly payments are taken: "2026-12-07" → "7th". */
export function paymentDay(startIso: string): string {
  return ordinal(Number(startIso.slice(8, 10)));
}

/**
 * The second payment, one month after the cover starts. A start on the 31st pays at the end of a
 * shorter month: "2027-01-31" → "2027-02-28".
 */
export function nextPaymentDate(startIso: string): string {
  const [y, m, d] = startIso.slice(0, 10).split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d, lastDay))).toISOString().slice(0, 10);
}

const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });

/** "2027-01-07" → "7 January". */
export function formatDayMonth(iso: string): string {
  return dayMonth.format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}
