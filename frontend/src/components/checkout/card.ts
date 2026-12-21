import { TODAY } from '@/data/fixtures';
import type { CardDetails } from '@/services';

/** Card number, expiry and security code: formatting as the customer types, and the checks before paying. */

export type CardErrors = Partial<Record<keyof CardDetails, string>>;

export const digits = (s: string) => s.replace(/\D/g, '');
/** The Luhn check every real card number passes: catches a mistyped digit before paying. */
function luhn(number: string) {
  let sum = 0;
  for (let i = 0; i < number.length; i++) {
    let d = Number(number[number.length - 1 - i]);
    if (i % 2 === 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return sum % 10 === 0;
}

/** 4242424242424242 → "4242 4242 4242 4242". */
const formatCardNumber = (s: string) =>
  digits(s)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ');

/** 1228 → "12 / 28". A first digit above 1 can only be a single-digit month, so 4 → "04". */
const formatExpiry = (s: string) => {
  let d = digits(s).slice(0, 4);
  if (/^[2-9]/.test(d)) d = `0${d}`.slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
};

export const FORMATTERS: Partial<Record<keyof CardDetails, (s: string) => string>> = {
  number: formatCardNumber,
  expiry: formatExpiry,
  cvc: (s) => digits(s).slice(0, 4),
};

/**
 * Reformatting moves the caret to the end. Put it back after the same number of digits it had
 * before, so editing in the middle of a card number doesn't throw the cursor around.
 */
export function restoreCaret(input: HTMLInputElement, raw: string, formatted: string) {
  const caret = input.selectionStart ?? raw.length;
  const digitsBefore = digits(raw.slice(0, caret)).length;
  let pos = 0;
  for (let seen = 0; pos < formatted.length && seen < digitsBefore; pos++) if (/\d/.test(formatted[pos])) seen++;
  requestAnimationFrame(() => {
    if (document.activeElement === input) input.setSelectionRange(pos, pos);
  });
}

export function validateCard(card: CardDetails): CardErrors {
  const errors: CardErrors = {};
  if (!card.name.trim()) errors.name = 'Enter the name on the card.';
  const number = digits(card.number);
  if (!number) errors.number = 'Enter the card number.';
  else if (number.length !== 16) errors.number = 'Enter the 16-digit card number.';
  else if (!luhn(number)) errors.number = 'Check your card number. One of the digits looks wrong.';
  const m = card.expiry.replace(/\s/g, '').match(/^(\d{1,2})\/(\d{2})$/);
  if (!card.expiry.trim()) errors.expiry = 'Enter the expiry date.';
  else if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) errors.expiry = 'Enter the expiry as MM / YY, like 12 / 28.';
  else {
    const [ty, tm] = [Number(TODAY.slice(2, 4)), Number(TODAY.slice(5, 7))];
    const [ey, em] = [Number(m[2]), Number(m[1])];
    if (ey < ty || (ey === ty && em < tm)) errors.expiry = 'This card has expired. Use a future date.';
  }
  if (!card.cvc.trim()) errors.cvc = 'Enter the security code.';
  else if (!/^\d{3,4}$/.test(card.cvc.trim())) errors.cvc = 'Enter the 3 digits on the back of the card.';
  return errors;
}
