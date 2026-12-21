import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { POLICY, TEST_CARDS, TODAY, priceFor } from './data/fixtures.js';
import { generateQuoteSchema, paymentSchema, policySchema, recalculateSchema } from './schemas.js';
import { createStore, type Payment, type Policy, type Quote, type Store } from './store.js';

export type FailKind = 'quote' | 'recalc' | 'payment';

export type AppOptions = {
  store?: Store;
  /** Simulated processing time in ms. Defaults to a realistic 800–1500 ms. */
  delayMs?: () => number;
  /** Clock for timestamps; defaults to the demo's fixed "today" plus the real time of day. */
  now?: () => string;
};

class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

const UNPRICEABLE_MESSAGE = 'We can’t give an instant price for this number of employees. Our team can quote it for you.';

function randomDelay() {
  const fixed = process.env.DEMO_DELAY_MS;
  if (fixed !== undefined) return Number(fixed);
  return 800 + Math.floor(Math.random() * 700);
}

function demoNow() {
  // Keep the demo's date fixed at 7 December 2026, with the real time of day.
  return `${TODAY}T${new Date().toISOString().slice(11)}`;
}

/** Any real card number passes the Luhn check, so the API accepts any card that does, like a real provider in test mode. */
function passesLuhn(number: string) {
  if (!/^\d{12,19}$/.test(number)) return false;
  let sum = 0;
  for (let i = 0; i < number.length; i++) {
    let d = Number(number[number.length - 1 - i]);
    if (i % 2 === 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return sum % 10 === 0;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Reviewers can force one failure per request with the `x-demo-fail` header. */
function failRequested(req: Request, kind: FailKind) {
  const header = req.header('x-demo-fail');
  return header?.split(',').map((s) => s.trim()).includes(kind) ?? false;
}

function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(400, 'INVALID_REQUEST', 'Some answers were missing or invalid. Check them and try again.');
  }
  return result.data;
}

function requirePrice(employees: number) {
  const price = priceFor(employees);
  if (price === undefined) throw new ApiError(422, 'UNPRICEABLE', UNPRICEABLE_MESSAGE);
  return price;
}

export function createApp(options: AppOptions = {}) {
  const store = options.store ?? createStore();
  const delay = options.delayMs ?? randomDelay;
  const now = options.now ?? demoNow;

  const app = express();
  app.use(cors({ origin: true, allowedHeaders: ['Content-Type', 'x-demo-fail'] }));
  app.use(express.json({ limit: '50kb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true, service: 'bright-spell-api' });
  });

  /** Generate a quote. Idempotent on quoteId: repeats and retries return the same quote. */
  app.post('/quotes', async (req, res) => {
    const { quoteId, answers } = parse(generateQuoteSchema, req.body);

    const existing = store.quotes.get(quoteId);
    if (existing) return res.json({ quote: existing, replayed: true });

    const pending = store.pendingQuotes.get(quoteId);
    if (pending) return res.json({ quote: await pending, replayed: true });

    const monthlyPence = requirePrice(answers.employees);
    const shouldFail = failRequested(req, 'quote');

    const work = (async () => {
      await sleep(delay());
      if (shouldFail) {
        throw new ApiError(503, 'QUOTE_FAILED', "We couldn't work out your price just now. Your answers are saved.");
      }
      const quote: Quote = {
        id: quoteId,
        version: 1,
        employees: answers.employees,
        monthlyPence,
        createdAt: now(),
      };
      store.quotes.set(quoteId, quote);
      return quote;
    })();

    store.pendingQuotes.set(quoteId, work);
    try {
      const quote = await work;
      res.json({ quote, replayed: false });
    } finally {
      store.pendingQuotes.delete(quoteId);
    }
  });

  /** Reprice an existing quote after an answer changes. Each success is a new version. */
  app.post('/quotes/:id/recalculate', async (req, res) => {
    const quoteId = String(req.params.id);
    const { answers, fromVersion, previousMonthlyPence } = parse(recalculateSchema, req.body);
    const monthlyPence = requirePrice(answers.employees);

    const key = `${quoteId}:${fromVersion}:${answers.employees}`;
    const cached = store.recalcs.get(key);
    if (cached) return res.json({ quote: cached, replayed: true });

    const current = store.quotes.get(quoteId);
    if (current && current.version > fromVersion) {
      throw new ApiError(409, 'STALE_VERSION', 'This quote has changed since you last saw it. Refresh to see the latest price.');
    }

    await sleep(delay());
    if (failRequested(req, 'recalc')) {
      throw new ApiError(503, 'RECALC_FAILED', "We couldn't update your price just now. Your change is saved.");
    }

    const quote: Quote = {
      id: quoteId,
      version: fromVersion + 1,
      employees: answers.employees,
      monthlyPence,
      previousMonthlyPence: current?.monthlyPence ?? previousMonthlyPence,
      createdAt: now(),
    };
    store.quotes.set(quoteId, quote);
    store.recalcs.set(key, quote);
    res.json({ quote, replayed: false });
  });

  /** Take the first monthly payment. Idempotent on idempotencyKey: one key, at most one charge. */
  app.post('/payments', async (req, res) => {
    const body = parse(paymentSchema, req.body);

    const existing = store.payments.get(body.idempotencyKey);
    if (existing) return res.json({ payment: existing, replayed: true });

    const pending = store.pendingPayments.get(body.idempotencyKey);
    if (pending) return res.json({ payment: await pending, replayed: true });

    const price = requirePrice(body.employees);
    if (price !== body.amountPence) {
      throw new ApiError(409, 'PRICE_MISMATCH', 'Your price has changed. Review and accept the latest quote before paying.');
    }
    const quote = store.quotes.get(body.quoteId);
    if (quote && quote.version !== body.quoteVersion) {
      throw new ApiError(409, 'STALE_VERSION', 'Your quote has changed. Review and accept the latest quote before paying.');
    }

    const cardNumber = body.card.number.replace(/\D/g, '');
    const shouldFail = failRequested(req, 'payment');

    const work = (async () => {
      await sleep(delay());
      if (shouldFail) {
        throw new ApiError(503, 'PAYMENT_UNAVAILABLE', "We couldn't reach the payment provider. You haven't been charged. Try again.");
      }
      if (cardNumber === TEST_CARDS.decline) {
        throw new ApiError(402, 'CARD_DECLINED', 'Your card was declined and you haven’t been charged. Check the details or try another card.');
      }
      if (!passesLuhn(cardNumber)) {
        throw new ApiError(422, 'INVALID_CARD', 'Check your card number. One of the digits looks wrong.');
      }
      const payment: Payment = {
        id: `pay_${randomUUID().slice(0, 8)}`,
        idempotencyKey: body.idempotencyKey,
        quoteId: body.quoteId,
        quoteVersion: body.quoteVersion,
        amountPence: body.amountPence,
        cardLast4: cardNumber.slice(-4),
        status: 'succeeded',
        paidAt: now(),
      };
      store.payments.set(body.idempotencyKey, payment);
      store.charges.push(payment);
      return payment;
    })();

    store.pendingPayments.set(body.idempotencyKey, work);
    try {
      const payment = await work;
      res.json({ payment, replayed: false });
    } finally {
      store.pendingPayments.delete(body.idempotencyKey);
    }
  });

  /** Issue the policy for a successful payment. One payment, one policy. */
  app.post('/policies', async (req, res) => {
    const body = parse(policySchema, req.body);

    const existing = store.policies.get(body.paymentId);
    if (existing) return res.json({ policy: existing, replayed: true });

    await sleep(Math.min(delay(), 600));
    const policy: Policy = {
      reference: POLICY.reference,
      status: 'active',
      quoteId: body.quoteId,
      quoteVersion: body.quoteVersion,
      paymentId: body.paymentId,
      employees: body.employees,
      monthlyPence: body.monthlyPence,
      coverStart: POLICY.coverStart,
      coverEnd: POLICY.coverEnd,
      issuedAt: now(),
    };
    store.policies.set(body.paymentId, policy);
    res.json({ policy, replayed: false });
  });

  app.use((_req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found.' } });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ApiError) {
      return res.status(err.status).json({ error: { code: err.code, message: err.message } });
    }
    console.error(err);
    res.status(500).json({ error: { code: 'INTERNAL', message: 'Something went wrong on our side. Try again.' } });
  });

  return { app, store };
}

/**
 * A ready-made app. Vercel deploys this file (it looks for src/app.ts first) and serves its
 * default export; locally, server.ts listens on a port with the same app.
 */
export default createApp().app;
