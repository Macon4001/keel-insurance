import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from './app.js';

const answers = (employees: number) => ({
  activity: 'Retail bakery selling bread, cakes and pastries',
  businessName: 'Willow Bakery',
  employees,
  turnoverPence: 180_000_00,
  previousClaims: 'none',
  coverPublicLiability: true,
  coverEquipment: true,
  startDate: '2026-12-07',
});

const card = (number = '4242 4242 4242 4242') => ({ name: 'Alex Morgan', number, expiry: '12/28', cvc: '123' });

let ctx: ReturnType<typeof createApp>;
beforeEach(() => {
  ctx = createApp({ delayMs: () => 5, now: () => '2026-12-07T09:00:00.000Z' });
});

describe('POST /quotes', () => {
  it('prices 2 employees at £65 a month', async () => {
    const res = await request(ctx.app).post('/quotes').send({ quoteId: 'quote-abc-123', answers: answers(2) });
    expect(res.status).toBe(200);
    expect(res.body.quote).toMatchObject({ id: 'quote-abc-123', version: 1, employees: 2, monthlyPence: 6500 });
  });

  it('never invents a price for other employee counts', async () => {
    const res = await request(ctx.app).post('/quotes').send({ quoteId: 'quote-abc-123', answers: answers(3) });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('UNPRICEABLE');
    expect(res.body.error.message).toMatch(/can’t give an instant price/);
  });

  it('creates one quote for repeated and concurrent submits', async () => {
    const body = { quoteId: 'quote-dup-001', answers: answers(2) };
    const [a, b] = await Promise.all([
      request(ctx.app).post('/quotes').send(body),
      request(ctx.app).post('/quotes').send(body),
    ]);
    const c = await request(ctx.app).post('/quotes').send(body);
    expect([a.body.quote, b.body.quote, c.body.quote].every((q) => q.id === 'quote-dup-001')).toBe(true);
    expect(ctx.store.quotes.size).toBe(1);
    expect(c.body.replayed).toBe(true);
  });

  it('fails once when asked, then the retry with the same id succeeds', async () => {
    const body = { quoteId: 'quote-retry-01', answers: answers(2) };
    const failed = await request(ctx.app).post('/quotes').set('x-demo-fail', 'quote').send(body);
    expect(failed.status).toBe(503);
    expect(ctx.store.quotes.size).toBe(0);
    const retry = await request(ctx.app).post('/quotes').send(body);
    expect(retry.status).toBe(200);
    expect(retry.body.quote.id).toBe('quote-retry-01');
  });

  it('rejects invalid answers', async () => {
    const res = await request(ctx.app).post('/quotes').send({ quoteId: 'quote-bad-0001', answers: { ...answers(2), employees: 2.5 } });
    expect(res.status).toBe(400);
  });
});

describe('POST /quotes/:id/recalculate', () => {
  it('reprices 4 employees at £82 as version 2, remembering £65', async () => {
    await request(ctx.app).post('/quotes').send({ quoteId: 'quote-recalc-1', answers: answers(2) });
    const res = await request(ctx.app)
      .post('/quotes/quote-recalc-1/recalculate')
      .send({ fromVersion: 1, previousMonthlyPence: 6500, answers: answers(4) });
    expect(res.status).toBe(200);
    expect(res.body.quote).toMatchObject({ version: 2, employees: 4, monthlyPence: 8200, previousMonthlyPence: 6500 });
  });

  it('keeps the old quote when recalculation fails', async () => {
    await request(ctx.app).post('/quotes').send({ quoteId: 'quote-recalc-2', answers: answers(2) });
    const res = await request(ctx.app)
      .post('/quotes/quote-recalc-2/recalculate')
      .set('x-demo-fail', 'recalc')
      .send({ fromVersion: 1, previousMonthlyPence: 6500, answers: answers(4) });
    expect(res.status).toBe(503);
    expect(ctx.store.quotes.get('quote-recalc-2')).toMatchObject({ version: 1, monthlyPence: 6500 });
  });
});

describe('POST /payments and /policies', () => {
  const pay = (overrides: Record<string, unknown> = {}) => ({
    idempotencyKey: 'pay-key-0001',
    quoteId: 'quote-pay-0001',
    quoteVersion: 1,
    employees: 4,
    amountPence: 8200,
    card: card(),
    ...overrides,
  });

  it('charges exactly once for double clicks and retries', async () => {
    const [a, b] = await Promise.all([
      request(ctx.app).post('/payments').send(pay()),
      request(ctx.app).post('/payments').send(pay()),
    ]);
    const c = await request(ctx.app).post('/payments').send(pay());
    expect(a.status).toBe(200);
    expect(b.body.payment.id).toBe(a.body.payment.id);
    expect(c.body.payment.id).toBe(a.body.payment.id);
    expect(ctx.store.charges).toHaveLength(1);
  });

  it('declines the decline test card without charging, then a retry succeeds once', async () => {
    const declined = await request(ctx.app).post('/payments').send(pay({ card: card('4000 0000 0000 0002') }));
    expect(declined.status).toBe(402);
    expect(ctx.store.charges).toHaveLength(0);
    const retry = await request(ctx.app).post('/payments').send(pay());
    expect(retry.status).toBe(200);
    expect(ctx.store.charges).toHaveLength(1);
  });

  it('accepts any valid card number and rejects a mistyped one without charging', async () => {
    const mistyped = await request(ctx.app).post('/payments').send(pay({ card: card('4242 4242 4242 4243') }));
    expect(mistyped.status).toBe(422);
    expect(ctx.store.charges).toHaveLength(0);
    const other = await request(ctx.app).post('/payments').send(pay({ card: card('5555 5555 5555 4444') }));
    expect(other.status).toBe(200);
    expect(other.body.payment.cardLast4).toBe('4444');
  });

  it('fails once on request without charging', async () => {
    const failed = await request(ctx.app).post('/payments').set('x-demo-fail', 'payment').send(pay());
    expect(failed.status).toBe(503);
    expect(ctx.store.charges).toHaveLength(0);
  });

  it('refuses a payment that does not match the fixed price', async () => {
    const res = await request(ctx.app).post('/payments').send(pay({ amountPence: 6500 }));
    expect(res.status).toBe(409);
  });

  it('refuses payment against an out-of-date quote version', async () => {
    await request(ctx.app).post('/quotes').send({ quoteId: 'quote-pay-0001', answers: answers(2) });
    await request(ctx.app)
      .post('/quotes/quote-pay-0001/recalculate')
      .send({ fromVersion: 1, previousMonthlyPence: 6500, answers: answers(4) });
    const res = await request(ctx.app).post('/payments').send(pay({ quoteVersion: 1 }));
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('STALE_VERSION');
  });

  it('issues one policy, DEMO-WB-001, per payment', async () => {
    const paid = await request(ctx.app).post('/payments').send(pay());
    const body = {
      paymentId: paid.body.payment.id,
      quoteId: 'quote-pay-0001',
      quoteVersion: 1,
      employees: 4,
      monthlyPence: 8200,
      startDate: '2026-12-07',
    };
    const a = await request(ctx.app).post('/policies').send(body);
    const b = await request(ctx.app).post('/policies').send(body);
    expect(a.body.policy).toMatchObject({ reference: 'DEMO-WB-001', status: 'active', coverStart: '2026-12-07', coverEnd: '2027-12-06' });
    expect(b.body.replayed).toBe(true);
    expect(ctx.store.policies.size).toBe(1);
  });
});
