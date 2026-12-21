import { describe, expect, it } from 'vitest';
import { FORMATTERS, validateCard } from './card';

const good = { name: 'Alex Morgan', number: '4242 4242 4242 4242', expiry: '12 / 28', cvc: '123' };

describe('card details', () => {
  it('accepts the demo card', () => {
    expect(validateCard(good)).toEqual({});
  });

  it('catches a mistyped digit and an expired card', () => {
    const errors = validateCard({ ...good, number: '4242 4242 4242 4241', expiry: '11 / 26' });
    expect(errors.number).toMatch(/digits looks wrong/);
    expect(errors.expiry).toMatch(/expired/);
  });

  it('formats the number and expiry as they are typed', () => {
    expect(FORMATTERS.number!('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(FORMATTERS.expiry!('1228')).toBe('12 / 28');
    expect(FORMATTERS.expiry!('4')).toBe('04');
  });
});
