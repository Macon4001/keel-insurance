/**
 * Fixed demo data for the Bright Spell quote API.
 * The frontend keeps its own copy (two independent apps); keep them in step.
 * Money is always integer pence.
 */

/** The fictional "today" for the whole demo. */
export const TODAY = '2026-12-07';

/** Simulated rating: the only employee counts this demo can price. */
export const MONTHLY_PRICE_PENCE_BY_EMPLOYEES: Readonly<Record<number, number>> = {
  2: 6500,
  4: 8200,
};

export const COVER = {
  publicLiabilityLimitPence: 1_000_000_00,
  equipmentCoverPence: 15_000_00,
  equipmentExcessPence: 250_00,
  exclusions: ['Stock spoilage'],
} as const;

export const POLICY = {
  reference: 'DEMO-WB-001',
  coverStart: '2026-12-07',
  coverEnd: '2027-12-06',
  instalments: 12,
} as const;

export const TEST_CARDS = {
  success: '4242424242424242',
  decline: '4000000000000002',
} as const;

export function priceFor(employees: number): number | undefined {
  return MONTHLY_PRICE_PENCE_BY_EMPLOYEES[employees];
}
