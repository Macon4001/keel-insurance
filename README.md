# Keel Insurance

A quote-to-purchase prototype for small-business insurance. The customer answers a few plain questions, gets a price,
corrects an answer and sees the price change, accepts, pays with a test card, and lands on their policy dashboard.

Keel is a fictional insurer. Every figure is sample data, no real cover is created and no real payment is taken.

<p>
  <img src="frontend/docs/screenshots/06-repriced.jpg" alt="The revised quote: £82 a month, up £17, with the reason" width="49%" />
  <img src="frontend/docs/screenshots/09-policy.jpg" alt="The policy dashboard for Willow Bakery" width="49%" />
</p>

This is the second iteration of the project. The first, Bright Spell, set up the quote engine, the demo API and the
journey logic. Keel keeps those and replaces the look, tightens the questions and adds the screens after purchase:
confirmation and a policy dashboard.

- [`frontend/`](frontend): the Next.js app (port 3100). Its [README](frontend/README.md) walks through the journey
  with screenshots.
- [`backend/`](backend): an Express API that simulates rating, payment and policy issue (port 4100). See its
  [README](backend/README.md).
- [`docs/designs/`](docs/designs): the Keel design screens, their HTML source and the brand assets.

## Running it

Built and tested with Node 22.

```bash
cd backend && npm install && npm run dev     # http://localhost:4100
cd frontend && npm install && npm run dev    # http://localhost:3100
```

Tests: `npm test` in either folder runs the unit tests. `npm run test:e2e` in `frontend/` runs the browser journey on
desktop and mobile.

## Replay notes

- **The story:** Willow Bakery in Bristol quotes with 2 employees (£65 a month), corrects it to 4 (£82 a month),
  accepts and pays, and is issued policy DEMO-WB-001. **Demo controls** (bottom right) fill each step with the story's
  answers.
- **Changing an answer:** on the quote page, **Change answers** opens a drawer where any detail can be corrected. Only
  the employee count changes the price. The page shows the price updating, then what changed and why.
- **Prices are never invented.** Every figure comes from `frontend/src/data/fixtures.ts`. Choices without a price,
  such as £2m of public liability or stock spoilage cover, are shown but disabled and marked "Quote by phone".
  Instant prices exist for 2 and 4 employees only; try 3 to see the referral message.
- **Test cards:** `4242 4242 4242 4242` succeeds and `4000 0000 0000 0002` is declined. Any future expiry and any
  3-digit security code. The checkout page lists both, with a button to fill each.
- **Failures on demand:** Demo controls can make the next quote, recalculation or payment fail. The same works with
  `?fail=quote`, `?fail=recalc` or `?fail=payment` on any URL (comma-separate several).
- **Dates:** the quote and purchase happen on a fixed "today" of 7 December 2026. The policy dashboard counts cover
  days from the real date, never earlier than that.
- **Dark mode:** the site opens in light mode. The sun and moon button in the top bar switches to dark, and the
  choice is remembered.
- **Start over:** add `?reset=1` to any URL.
