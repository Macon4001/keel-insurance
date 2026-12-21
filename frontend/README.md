# Keel Insurance: web app

A quote-to-purchase journey for small-business insurance. Five short steps lead to a price. Any answer can be
corrected on the quote page, and the price updates in place with the reason it changed. After paying, the customer
gets a confirmation page, a printable policy schedule and a policy dashboard.

It is a prototype: Keel is a fictional insurer, all figures are sample data, no real cover is created and no real
payments are taken.

<p>
  <img src="docs/screenshots/03-quote.jpg" alt="The quote: £65 a month for Willow Bakery" width="49%" />
  <img src="docs/screenshots/09-policy.jpg" alt="The policy dashboard" width="49%" />
</p>

## The journey

The story the prototype tells: **Willow Bakery** in Bristol quotes with 2 employees (£65 a month), corrects it to 4
(£82 a month), accepts and pays, and is issued policy **DEMO-WB-001**.

| Route               | What happens                                                                            |
| ------------------- | --------------------------------------------------------------------------------------- |
| `/quote/activity`   | Step 1: what the business does                                                          |
| `/quote/business`   | Step 2: name, address and main contact                                                  |
| `/quote/cover`      | Step 3: public liability and business equipment, and what isn't covered                 |
| `/quote/details`    | Step 4: premises, employees, turnover, claims and start date                            |
| `/quote/summary`    | Check the answers before pricing                                                        |
| `/quote/generating` | The price being worked out                                                              |
| `/quote/review`     | Step 5: the price, what it covers, the documents and acceptance. Any answer can be edited |
| `/buy/checkout`     | Pay the first month with a test card                                                    |
| `/buy/confirmation` | You're covered: what happens next, and the printable policy schedule                    |
| `/policy`           | The policy dashboard: cover, payments, documents, activity and changes                  |

`/` sends new visitors to the first question and returning ones to where they left off.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/01-business.jpg" alt="Tell us about your business" /></td>
    <td width="50%"><img src="docs/screenshots/02-cover.jpg" alt="Choosing cover, with a warning to tick both" /></td>
  </tr>
  <tr>
    <td>The step pills show where you are. The aside fills in as you answer.</td>
    <td>Cover starts unticked: the customer chooses. Options without a price say "Quote by phone".</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/04-change-answers.jpg" alt="The edit drawer, changing employees to 4" /></td>
    <td><img src="docs/screenshots/05-updating.jpg" alt="The price updating for 4 employees" /></td>
  </tr>
  <tr>
    <td>Change answers: every detail is editable, and only the employee count changes the price.</td>
    <td>The page returns to the price while it's worked out again.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/06-repriced.jpg" alt="The revised quote: £82 a month, up £17" /></td>
    <td><img src="docs/screenshots/07-checkout.jpg" alt="Checkout with the test cards" /></td>
  </tr>
  <tr>
    <td>The new price, with the old one struck through and the reason it changed.</td>
    <td>Checkout lists the test cards, with a button to fill each.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/08-covered.jpg" alt="You're covered" /></td>
    <td><img src="docs/screenshots/10-policy-dialog.jpg" alt="Adding an employee from the dashboard" /></td>
  </tr>
  <tr>
    <td>Confirmation, with what happens next and the policy schedule to print or save as a PDF.</td>
    <td>Dashboard actions explain what happens next and who to call.</td>
  </tr>
</table>

### On a phone, and in the dark

<p>
  <img src="docs/screenshots/mobile-cover.jpg" alt="Choosing cover on a phone" width="24%" />
  <img src="docs/screenshots/mobile-quote.jpg" alt="The quote on a phone" width="24%" />
  <img src="docs/screenshots/mobile-policy.jpg" alt="The dashboard on a phone" width="24%" />
</p>

<img src="docs/screenshots/11-policy-dark.jpg" alt="The policy dashboard in dark mode" width="75%" />

Dark mode follows the device setting. The sun and moon button in the top bar overrides it, and choosing the device's
own setting again clears the override. The printed policy schedule is always light.

## Running it

Built and tested with Node 22. The app needs the demo API in [`../backend`](../backend), which simulates rating,
payment and policy issue.

```bash
# The API: http://localhost:4100
cd ../backend && npm install && npm run dev

# This app: http://localhost:3100
npm install && npm run dev
```

| Variable              | Default                 | What it does          |
| --------------------- | ----------------------- | --------------------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4100` | Where the demo API is |

## Trying it out

- **Demo controls** (bottom right) fill each step with the story's answers, and can make the next quote,
  recalculation or payment fail.
- **Correcting answers:** on the quote page, **Change answers** edits any detail about the business.
- **A failed update:** turn on "Fail the next recalculation", then change the employee count. The old price is struck
  through and marked out of date, the new count is kept, and buying is blocked until **Try again** succeeds.
- **Unsupported employee counts:** instant prices exist for 2 and 4 employees only. Try 3 to see the referral
  message, which appears instead of an error.
- **Test cards:** `4242 4242 4242 4242` succeeds and `4000 0000 0000 0002` is declined. Use any future expiry and any
  3-digit security code.
- **Failures by URL:** add `?fail=quote`, `?fail=recalc` or `?fail=payment` to any URL (comma-separate several).
- **Start over:** add `?reset=1` to any URL.

Answers are kept in the browser between visits, so a reload or a return visit resumes where you left off. Data saved
by the first iteration, Bright Spell, is moved over once on load.

## Rules the app keeps

- **No invented prices.** Every figure comes from [`src/data/fixtures.ts`](src/data/fixtures.ts). Anything without a
  price is shown disabled and marked "Quote by phone".
- **Nothing is chosen for the customer.** Cover starts unticked, and the online price needs both covers.
- **A price is accepted for one version.** Changing an answer after accepting clears the acceptance, and the page
  explains why it must be accepted again.
- **A payment is taken once.** Retries and double clicks reuse the same payment key.

## Scripts

| Command                | What it does                                                          |
| ---------------------- | --------------------------------------------------------------------- |
| `npm run dev`          | Development server on port 3100                                       |
| `npm run build`        | Production build                                                      |
| `npm start`            | Serve the production build on port 3100                               |
| `npm test`             | Unit tests (Vitest): journey, fixtures, formatting, checkout, step pills and policy dates |
| `npm run test:e2e`     | Browser tests (Playwright) of the whole story, on desktop and mobile  |
| `npm run typecheck`    | TypeScript check                                                      |
| `npm run lint`         | ESLint                                                                |
| `npm run format`       | Prettier                                                              |
| `npm run icons:render` | Re-render the favicons from the Keel mark                             |

The browser tests start the API and the app if they aren't already running. They expect the API in the sibling
`backend/` folder.

## How it's built

Next.js (App Router), React, TypeScript, Tailwind CSS v4 and Zod for validating answers.

```
src/
  app/          One folder per step: quote/* for the questions and the price, buy/* for paying, policy/ for the dashboard
  components/
    keel/       The Keel design system: tokens in use, buttons, fields, cards, cover cards, top bar, logo, icons
    checkout/   Card and billing checks, payment frequency
    policy/     Policy card, dashboard cards, action dialogs, activity and policy dates
  journey/      Journey state: reducer, schemas, selectors and storage between visits
  services/     Calls to the demo API; the only place that would change for real providers
  demo/         Demo controls: fill a step, arm a failure
  data/         Sample prices, cover limits and dates
  lib/          Formatting and storage
e2e/            Playwright tests of the whole story
scripts/        The favicon renderer
docs/           Screenshots for this README
```

The design tokens (colours, type, radii and shadows, light and dark) are in [`src/app/globals.css`](src/app/globals.css).

## Designs

The Keel designs are in [`../docs/designs`](../docs/designs): one PNG per screen, the HTML each was built from (with
exact colours, spacing and copy), the brand assets, and every screen in
[All screens.pdf](../docs/designs/All%20screens.pdf).
