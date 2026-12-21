/**
 * Every fixed value in the demo lives here. Components import from this file
 * and never hard-code these values. Money is always integer pence.
 * The backend keeps its own copy in backend/src/data/fixtures.ts.
 */

/** The fictional "today". Use this wherever the app needs "now". */
export const TODAY = '2026-12-07';

/** The answers in the scripted story. Used by the demo "Fill with story answers" control only. */
export const STORY = {
  businessName: 'Willow Bakery',
  activity: 'Retail bakery selling bread, cakes and pastries',
  premises: 'leased-shop',
  addressLine1: '24 Willow Lane',
  town: 'Bristol',
  postcode: 'BS1 4QA',
  contactName: 'Alex Morgan',
  email: 'alex@willowbakery.example',
  tradingSince: '2023',
  turnoverPence: 180_000_00,
  employeesFirst: 2,
  employeesCorrected: 4,
  previousClaims: 'none',
  startDate: '2026-12-07',
} as const;

/** Simulated rating. These are the only prices the demo can show. */
export const MONTHLY_PRICE_PENCE_BY_EMPLOYEES: Readonly<Record<number, number>> = {
  2: 65_00,
  4: 82_00,
};

/** Insurance premium tax, included in every monthly price. */
export const IPT_RATE = 0.12;

export type PriceBreakdown = { publicLiabilityPence: number; equipmentPence: number; iptPence: number };

/**
 * Where each monthly price goes. Each row adds up to its monthly price exactly, and IPT is 12% of
 * the two covers, rounded to the penny.
 *
 * £82 is the brief's own split. £65 keeps the same equipment price and tax rate: only public
 * liability changes with the number of employees, which is what the price-change note tells the
 * customer ("more people at work means more chance of an accident").
 */
export const PRICE_BREAKDOWN_PENCE_BY_EMPLOYEES: Readonly<Record<number, PriceBreakdown>> = {
  2: { publicLiabilityPence: 34_23, equipmentPence: 23_81, iptPence: 6_96 },
  4: { publicLiabilityPence: 49_40, equipmentPence: 23_81, iptPence: 8_79 },
};

/**
 * A valid whole number we have no instant price for. A real insurer would refer it to a person,
 * not reject it, so it's shown as information. The demo note is labelled and kept separate.
 */
export const REFERRAL = {
  title: (employees: number) =>
    `We can’t give an instant price for ${employees} ${employees === 1 ? 'employee' : 'employees'}`,
  body: 'Our team can quote this for you, usually within one working day.',
  demoNote: 'Instant prices are available for 2 or 4 employees.',
} as const;

export const COVER = {
  publicLiabilityLimitPence: 1_000_000_00,
  equipmentCoverPence: 15_000_00,
  equipmentExcessPence: 250_00,
  exclusions: ['Stock spoilage'],
} as const;

export const CHECKOUT = {
  coverStart: '2026-12-07',
  coverEnd: '2027-12-06',
  policyReference: 'DEMO-WB-001',
  instalments: 12,
  additionalFeesPence: 0,
} as const;

export const TEST_CARDS = {
  success: { number: '4242 4242 4242 4242', label: 'Payment succeeds' },
  decline: { number: '4000 0000 0000 0002', label: 'Card is declined' },
  expiryHint: 'Any future date, for example 12 / 28',
  cvcHint: 'Any 3 digits, for example 123',
} as const;

export const PREMISES_OPTIONS = [
  { value: 'leased-shop', label: 'One leased shop', hint: 'Equipment kept on site' },
  { value: 'owned-shop', label: 'One shop we own', hint: 'Equipment kept on site' },
  { value: 'home', label: 'From home', hint: 'Equipment kept at home' },
] as const;

export function priceForEmployees(employees: number): number | undefined {
  return MONTHLY_PRICE_PENCE_BY_EMPLOYEES[employees];
}

export function priceBreakdownFor(employees: number): PriceBreakdown | undefined {
  return PRICE_BREAKDOWN_PENCE_BY_EMPLOYEES[employees];
}
