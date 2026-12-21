# Keel Insurance: demo API

The API behind the Keel Insurance quote-to-purchase prototype. It simulates the three services a real insurance
journey depends on: a **rating engine** that prices a quote, a **payment provider** that takes the first monthly
payment, and **policy issue**. The web app is in [`../frontend`](../frontend).

It is a simulation: Keel is a fictional insurer, prices come from a fixed table, no card is ever charged and no
cover is created. What it does model faithfully is the behaviour a real journey has to cope with: slow responses,
failures, retries, double clicks, declined cards and prices that change underneath the customer.

Built with Express 5, TypeScript and Zod; tested with Vitest and Supertest.

## Running it

Built and tested with Node 22.

```bash
npm install
npm run dev      # http://localhost:4100, restarts on changes
```

Check it's up:

It was first built for Bright Spell, the project's first iteration, and still reports that service name:

```bash
curl http://localhost:4100/health
# {"ok":true,"service":"bright-spell-api"}
```

The web app expects the API at `http://localhost:4100` unless its `NEXT_PUBLIC_API_URL` says otherwise.

| Variable        | Default        | What it does                                                                            |
| --------------- | -------------- | --------------------------------------------------------------------------------------- |
| `PORT`          | `4100`         | Port for `npm run dev` and `npm start`                                                  |
| `DEMO_DELAY_MS` | 800 to 1500 ms | Fixed processing time for every call. The browser tests set it to `300`; `0` is instant |

## Scripts

| Command             | What it does                               |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Development server with reload (tsx)       |
| `npm run build`     | Compile to `dist/`                         |
| `npm start`         | Run the compiled server                    |
| `npm test`          | Unit and HTTP tests (Vitest and Supertest) |
| `npm run typecheck` | TypeScript check                           |

## The story it prices

The demo follows one customer, **Willow Bakery**:

1. Quotes with 2 employees: **£65 a month**.
2. Corrects it to 4 employees: **£82 a month**, as version 2 of the same quote.
3. Pays the first month with a test card.
4. Is issued policy **DEMO-WB-001**, covering 7 December 2026 to 6 December 2027.

Only the number of employees affects the price, and only 2 and 4 can be priced instantly. Any other count gets a
clear "our team can quote this for you" response instead of an invented price. The demo's "today" is fixed at
7 December 2026; timestamps use that date with the real time of day.

All money is in integer pence (`6500` is £65.00).

| Fixed data               | Value                       |
| ------------------------ | --------------------------- |
| 2 employees              | £65 a month                 |
| 4 employees              | £82 a month                 |
| Public liability limit   | £1,000,000                  |
| Business equipment cover | £15,000, with a £250 excess |
| Not covered              | Stock spoilage              |
| Payments                 | 12 monthly instalments      |

These live in [`src/data/fixtures.ts`](src/data/fixtures.ts). The web app keeps its own copy, so change both together.

## Endpoints

All requests and responses are JSON. Every successful response says whether it was `replayed`: `true` means the
request repeated an earlier one and got the original result back, with nothing done twice.

| Method | Path                      | What it does                              |
| ------ | ------------------------- | ----------------------------------------- |
| `GET`  | `/health`                 | Liveness check                            |
| `POST` | `/quotes`                 | Price a new quote                         |
| `POST` | `/quotes/:id/recalculate` | Reprice a quote after an answer changes   |
| `POST` | `/payments`               | Take the first monthly payment            |
| `POST` | `/policies`               | Issue the policy for a successful payment |

### `POST /quotes`

The client chooses the `quoteId`, so a retry after a timeout or a double click can't create a second quote. The
answers are the full set the journey collects; the price depends on `employees` alone.

```json
{
  "quoteId": "q_willow_0001",
  "answers": {
    "activity": "Retail bakery selling bread, cakes and pastries",
    "businessName": "Willow Bakery",
    "employees": 2,
    "turnoverPence": 18000000,
    "previousClaims": "none",
    "coverPublicLiability": true,
    "coverEquipment": true,
    "startDate": "2026-12-07"
  }
}
```

```json
{
  "quote": {
    "id": "q_willow_0001",
    "version": 1,
    "employees": 2,
    "monthlyPence": 6500,
    "createdAt": "2026-12-07T22:01:41.557Z"
  },
  "replayed": false
}
```

### `POST /quotes/:id/recalculate`

Send the version the customer was looking at and its price. A successful recalculation is a new version, and remembers
the price it replaced so the app can explain the change.

```json
{
  "fromVersion": 1,
  "previousMonthlyPence": 6500,
  "answers": { "...": "as above, with employees: 4" }
}
```

```json
{
  "quote": {
    "id": "q_willow_0001",
    "version": 2,
    "employees": 4,
    "monthlyPence": 8200,
    "previousMonthlyPence": 6500,
    "createdAt": "2026-12-07T22:01:41.567Z"
  },
  "replayed": false
}
```

### `POST /payments`

The client sends an `idempotencyKey`: one key is charged at most once, however many times it is sent. The amount must
match the price for the employee count, and the quote version must be the latest, so a customer can't pay an out-of-date
price.

```json
{
  "idempotencyKey": "pay_key_0003",
  "quoteId": "q_willow_0001",
  "quoteVersion": 2,
  "employees": 4,
  "amountPence": 8200,
  "card": {
    "name": "Alex Morgan",
    "number": "4242 4242 4242 4242",
    "expiry": "12/28",
    "cvc": "123"
  }
}
```

```json
{
  "payment": {
    "id": "pay_f6daaeca",
    "idempotencyKey": "pay_key_0003",
    "quoteId": "q_willow_0001",
    "quoteVersion": 2,
    "amountPence": 8200,
    "cardLast4": "4242",
    "status": "succeeded",
    "paidAt": "2026-12-07T22:01:41.579Z"
  },
  "replayed": false
}
```

Test cards, as with a real provider in test mode:

| Card number            | Result                                 |
| ---------------------- | -------------------------------------- |
| `4242 4242 4242 4242`  | Succeeds                               |
| `4000 0000 0000 0002`  | Declined (`402 CARD_DECLINED`)         |
| Any other valid number | Succeeds (it must pass the Luhn check) |
| A mistyped number      | Rejected (`422 INVALID_CARD`)          |

The expiry and security code are only checked for length. Only the last four digits of the card are kept.

### `POST /policies`

Issues the policy once per payment; sending the same `paymentId` again returns the same policy.

```json
{
  "paymentId": "pay_f6daaeca",
  "quoteId": "q_willow_0001",
  "quoteVersion": 2,
  "employees": 4,
  "monthlyPence": 8200,
  "startDate": "2026-12-07"
}
```

```json
{
  "policy": {
    "reference": "DEMO-WB-001",
    "status": "active",
    "quoteId": "q_willow_0001",
    "quoteVersion": 2,
    "paymentId": "pay_f6daaeca",
    "employees": 4,
    "monthlyPence": 8200,
    "coverStart": "2026-12-07",
    "coverEnd": "2027-12-06",
    "issuedAt": "2026-12-07T22:01:41.583Z"
  },
  "replayed": false
}
```

## Errors

Every error has the same shape, with a message written to be shown to the customer as it is:

```json
{
  "error": {
    "code": "CARD_DECLINED",
    "message": "Your card was declined and you haven’t been charged. Check the details or try another card."
  }
}
```

| Status | Code                  | When                                                             |
| ------ | --------------------- | ---------------------------------------------------------------- |
| 400    | `INVALID_REQUEST`     | The body is missing something or has the wrong type              |
| 402    | `CARD_DECLINED`       | The decline test card was used                                   |
| 404    | `NOT_FOUND`           | Unknown path                                                     |
| 409    | `STALE_VERSION`       | The quote has a newer version than the one sent                  |
| 409    | `PRICE_MISMATCH`      | The payment amount doesn't match the current price               |
| 422    | `UNPRICEABLE`         | No instant price for that number of employees                    |
| 422    | `INVALID_CARD`        | The card number fails the Luhn check                             |
| 503    | `QUOTE_FAILED`        | Pricing failed (on request, see below); the answers are kept     |
| 503    | `RECALC_FAILED`       | Repricing failed (on request); the previous quote still stands   |
| 503    | `PAYMENT_UNAVAILABLE` | The payment provider couldn't be reached (on request); no charge |
| 500    | `INTERNAL`            | Anything unexpected                                              |

## Failures on demand

To see how the journey recovers, add an `x-demo-fail` header naming the call to fail: `quote`, `recalc` or `payment`,
comma-separated for several. That request fails with a `503` and nothing is saved or charged; a retry without the
header succeeds. The web app sets this header from its Demo controls, or from `?fail=` in the page address.

```bash
curl -X POST http://localhost:4100/payments -H 'Content-Type: application/json' -H 'x-demo-fail: payment' -d @payment.json
```

## Safe to retry

The rules the API keeps, each covered by a test in [`src/app.test.ts`](src/app.test.ts):

- **One quote per quote id.** Repeats, and duplicates sent at the same moment, share a single result.
- **One charge per idempotency key.** Double clicks and retries after a timeout never charge twice.
- **One policy per payment.**
- **No paying a stale price.** A payment for an old quote version or a different amount is refused.
- **Failures leave nothing behind.** A failed quote, repricing or payment saves nothing and charges nothing.
- **No invented prices.** Counts other than 2 and 4 are referred, not guessed.

## Deploying to Vercel

Vercel deploys this repository as a single Express function with no extra configuration. It serves the default export
of [`src/app.ts`](src/app.ts); [`src/server.ts`](src/server.ts) is only for running it locally.

After deploying, set the web app's `NEXT_PUBLIC_API_URL` to the API's address and redeploy the web app. CORS allows any
origin, so no other setup is needed.

The store is in memory, so on Vercel it is per instance: an idle instance shuts down and takes its quotes and payments
with it. That is fine for demos, but a quote made just before a payment can occasionally be missing. A persistent store
(Redis, for example) would fix this.

## Project layout

```
src/
  app.ts            Routes, validation, simulated delays and failures, error handling
  server.ts         Starts the app on a port, for local runs
  schemas.ts        Zod schemas for every request body
  store.ts          In-memory store: quotes, payments, policies and in-flight requests
  data/fixtures.ts  Prices, cover, the policy and the test cards
  app.test.ts       Tests for every endpoint and rule above
```

## What a real service would add

- A database in place of the in-memory store.
- A real rating engine, payment provider and policy system behind the same four endpoints.
- A check that the payment exists before a policy is issued. This demo trusts the payment id it is sent.
- Authentication, rate limiting and a list of allowed origins in place of open CORS.
