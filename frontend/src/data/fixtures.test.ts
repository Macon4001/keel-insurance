import { describe, expect, it } from 'vitest';
import {
  IPT_RATE,
  MONTHLY_PRICE_PENCE_BY_EMPLOYEES,
  PRICE_BREAKDOWN_PENCE_BY_EMPLOYEES,
  priceBreakdownFor,
} from './fixtures';

describe('price breakdown', () => {
  it('has a breakdown for every price, and no breakdown without a price', () => {
    expect(Object.keys(PRICE_BREAKDOWN_PENCE_BY_EMPLOYEES)).toEqual(Object.keys(MONTHLY_PRICE_PENCE_BY_EMPLOYEES));
  });

  it.each(Object.entries(MONTHLY_PRICE_PENCE_BY_EMPLOYEES))('adds up to the monthly price for %s employees', (employees, monthly) => {
    const b = priceBreakdownFor(Number(employees))!;
    expect(b.publicLiabilityPence + b.equipmentPence + b.iptPence).toBe(monthly);
  });

  it.each(Object.keys(MONTHLY_PRICE_PENCE_BY_EMPLOYEES))('charges IPT at 12%% of the cover for %s employees', (employees) => {
    const b = priceBreakdownFor(Number(employees))!;
    expect(b.iptPence).toBe(Math.round((b.publicLiabilityPence + b.equipmentPence) * IPT_RATE));
  });

  it('keeps the brief’s split for £82', () => {
    expect(priceBreakdownFor(4)).toEqual({ publicLiabilityPence: 49_40, equipmentPence: 23_81, iptPence: 8_79 });
  });

  it('only changes public liability (and its tax) when the employee count changes', () => {
    expect(priceBreakdownFor(2)!.equipmentPence).toBe(priceBreakdownFor(4)!.equipmentPence);
    expect(priceBreakdownFor(2)!.publicLiabilityPence).toBeLessThan(priceBreakdownFor(4)!.publicLiabilityPence);
  });

  it('has nothing for a count the brief does not price', () => {
    expect(priceBreakdownFor(3)).toBeUndefined();
  });
});
