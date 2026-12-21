/**
 * In-memory store. Its job is idempotency, not durability:
 * - one quote per quote id (repeat submits return the same quote)
 * - one charge per payment idempotency key
 * - one policy per payment
 * A real service would back this with a database.
 */

export type Quote = {
  id: string;
  version: number;
  employees: number;
  monthlyPence: number;
  previousMonthlyPence?: number;
  createdAt: string;
};

export type Payment = {
  id: string;
  idempotencyKey: string;
  quoteId: string;
  quoteVersion: number;
  amountPence: number;
  cardLast4: string;
  status: 'succeeded';
  paidAt: string;
};

export type Policy = {
  reference: string;
  status: 'active';
  quoteId: string;
  quoteVersion: number;
  paymentId: string;
  employees: number;
  monthlyPence: number;
  coverStart: string;
  coverEnd: string;
  issuedAt: string;
};

export function createStore() {
  const quotes = new Map<string, Quote>();
  /** In-flight generations, so concurrent duplicates share one result. */
  const pendingQuotes = new Map<string, Promise<Quote>>();
  /** Recalculation results keyed by quote id + from-version + employees. */
  const recalcs = new Map<string, Quote>();
  const payments = new Map<string, Payment>();
  const pendingPayments = new Map<string, Promise<Payment>>();
  const policies = new Map<string, Policy>();
  /** Every successful charge, for tests and the demo's honesty. */
  const charges: Payment[] = [];

  return { quotes, pendingQuotes, recalcs, payments, pendingPayments, policies, charges };
}

export type Store = ReturnType<typeof createStore>;
