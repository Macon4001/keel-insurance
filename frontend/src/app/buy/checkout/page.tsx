'use client';

import { useEffect, useRef, useState } from 'react';
import { formatMoneyExact, paymentDay } from '@/components/checkout/billing';
import { type CardErrors, FORMATTERS, digits, restoreCaret, validateCard } from '@/components/checkout/card';
import { PayFrequency } from '@/components/checkout/PayFrequency';
import {
  Button,
  ButtonLink,
  Card,
  Checkbox,
  DetailList,
  ErrorSummary,
  Field,
  HelpCard,
  NavyCard,
  Note,
  StepIntro,
  StepLayout,
  TextButton,
  TrustCard,
} from '@/components/keel';
import { TEST_CARDS } from '@/data/fixtures';
import { FILL_CARD_EVENT } from '@/demo/DemoControls';
import { formatMoney, formatShortDate } from '@/lib/format';
import { STEP_PATHS, coverDates, quoteReference } from '@/journey/selectors';
import { useStep } from '@/journey/useStep';
import type { CardDetails } from '@/services';

const LABELS: Record<keyof CardDetails, string> = {
  name: 'Name on card',
  number: 'Card number',
  expiry: 'Expiry date',
  cvc: 'Security code',
};

const PROMISES = [
  '14 days to change your mind, full refund',
  'Documents emailed the moment you pay',
  'Cancel any time after that, no fee',
];

/** The failed-payment headline. Neutral, because a failure isn't always a decline. */
const FAILED_TITLE = 'Your payment didn’t go through.';

/** The error text, less any opening sentence that repeats the headline (as the fallback error does). */
function withoutTitle(error: string) {
  const plain = (t: string) => t.replace(/’/g, "'");
  return plain(error).startsWith(plain(FAILED_TITLE)) ? error.slice(FAILED_TITLE.length).trim() : error;
}

export default function CheckoutPage() {
  const { state, ops, reachable } = useStep('checkout');
  // Card details stay in this page only (never saved), and survive a failed attempt.
  const [card, setCard] = useState<CardDetails>({ name: state.answers.contactName, number: '', expiry: '', cvc: '' });
  const [attempt, setAttempt] = useState(0);
  const [summaryNote, setSummaryNote] = useState(false);
  const failureRef = useRef<HTMLDivElement>(null);

  const paymentStatus = state.payment?.status;
  const paid = paymentStatus === 'succeeded';

  /** Fills in a test card, with a future expiry date and a security code. */
  const fillTestCard = (number: string) => setCard((c) => ({ ...c, number, expiry: '12 / 28', cvc: '123' }));

  useEffect(() => {
    const fill = () => setCard((c) => ({ ...c, number: TEST_CARDS.success.number, expiry: '12 / 28', cvc: '123' }));
    window.addEventListener(FILL_CARD_EVENT, fill);
    return () => window.removeEventListener(FILL_CARD_EVENT, fill);
  }, []);

  // A failed payment is reported beside the Pay button, where the customer is looking. Bring it to
  // the middle of the screen and move focus to it, so it can't be missed.
  const failedError = paymentStatus === 'failed' ? state.payment?.error : undefined;
  useEffect(() => {
    const el = failureRef.current;
    if (!failedError || !el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    el.focus({ preventScroll: true });
  }, [failedError]);

  // Resume after a reload between payment and policy issue.
  useEffect(() => {
    if (paid && !state.policy && !state.policyError) void ops.finishPolicy();
  }, [paid, state.policy, state.policyError, ops]);

  const q = state.quote;
  if (!reachable || !q?.monthlyPence) return null;
  const monthly = q.monthlyPence;
  const a = state.answers;
  const { start, end } = coverDates(a);
  const day = paymentDay(start);
  const processing = paymentStatus === 'processing';
  const failed = paymentStatus === 'failed';
  const liveErrors: CardErrors = attempt > 0 ? validateCard(card) : {};
  const billingAddress = [a.addressLine1, `${a.town} ${a.postcode.toUpperCase()}`.trim()].filter(Boolean).join(', ');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (processing || paid) return;
    const errors = validateCard(card);
    setAttempt((n) => n + 1);
    if (Object.keys(errors).length) return;
    void ops.pay({ ...card, number: digits(card.number) });
  };

  const field = (key: keyof CardDetails) => ({
    name: key,
    label: LABELS[key],
    value: card[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      const format = FORMATTERS[key];
      const value = format ? format(raw) : raw;
      if (format && value !== raw) restoreCaret(e.target, raw, value);
      setCard((c) => ({ ...c, [key]: value }));
    },
    error: liveErrors[key],
    readOnly: processing || paid,
  });

  return (
    <StepLayout
      aside={
        <>
          <NavyCard padding="md" aria-labelledby="pay-today">
            <div className="flex flex-col gap-4">
              <span id="pay-today" className="text-[13px] font-medium text-navy-label">
                You&rsquo;ll pay today
              </span>
              <span className="text-5xl leading-none font-semibold tracking-[-0.04em] tabular-nums">
                {formatMoneyExact(monthly)}
              </span>
              <DetailList
                tone="navy"
                rows={[
                  { label: 'Business', value: a.businessName },
                  { label: 'Cover', value: `${formatShortDate(start)} to ${formatShortDate(end)}` },
                  { label: 'Quote', value: `${quoteReference(q.id)} · v${q.version}` },
                  { label: 'Then', value: `${formatMoney(monthly)} on the ${day}, monthly` },
                ]}
              />
              <div className="flex flex-col items-start gap-2">
                <button
                  type="button"
                  aria-expanded={summaryNote}
                  onClick={() => setSummaryNote((v) => !v)}
                  className="cursor-pointer text-sm font-medium text-white underline underline-offset-2"
                >
                  Read the policy summary
                </button>
                {summaryNote && (
                  <p className="m-0 text-[13px] text-navy-text">
                    It&rsquo;s in your quote email, and we&rsquo;ll send it again with your documents as soon as you pay.
                  </p>
                )}
              </div>
            </div>
          </NavyCard>
          <TrustCard title={null} items={PROMISES} />
          <HelpCard />
        </>
      }
    >
      <StepIntro kicker="Last step" title="Pay and start your cover" />

      <Note tone="success" role="status" title="Price confirmed.">
        We checked your quote again just now and {formatMoney(monthly)} a month still stands.
      </Note>

      {paid &&
        (state.policyError ? (
          <Note
            tone="alert"
            role="alert"
            title="Payment received, but your policy isn’t ready yet."
            action={
              <div>
                <Button onClick={() => void ops.finishPolicy()}>Try again</Button>
              </div>
            }
          >
            {state.policyError} You won&rsquo;t be charged again.
          </Note>
        ) : (
          <Note tone="info" role="status" title="Payment received.">
            Setting up your policy…
          </Note>
        ))}

      <ErrorSummary key={attempt} errors={liveErrors} labels={LABELS} />

      <PayFrequency monthlyPence={monthly} />

      <Card
        as="form"
        noValidate
        onSubmit={submit}
        aria-labelledby="card-details-title"
        aria-busy={processing || undefined}
        className="flex flex-col gap-5 px-6 py-7 sm:px-10 sm:py-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="card-details-title" className="m-0 text-lg font-semibold">
            Card details
          </h2>
        </div>

        <section
          aria-labelledby="test-cards-title"
          className="flex flex-col gap-3 rounded-xl border border-dashed border-keel-blue/40 bg-harbour px-4 py-4 sm:px-5"
        >
          <h3 id="test-cards-title" className="m-0 text-sm font-semibold">
            Test payment details
          </h3>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {[TEST_CARDS.success, TEST_CARDS.decline].map((c) => (
              <li key={c.number} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="text-[15px] font-medium tracking-wide tabular-nums">{c.number}</span>
                <span className="text-sm text-slate">{c.label}</span>
                {!paid && !processing && (
                  <TextButton className="!text-sm" onClick={() => fillTestCard(c.number)}>
                    Use this card<span className="sr-only">: {c.label.toLowerCase()}</span>
                  </TextButton>
                )}
              </li>
            ))}
          </ul>
          <p className="m-0 text-[13px] text-slate">
            {TEST_CARDS.expiryHint}. {TEST_CARDS.cvcHint}.
          </p>
        </section>

        <Field autoComplete="cc-name" {...field('name')} />
        <Field
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="1234 5678 9012 3456"
          maxLength={19}
          figures
          {...field('number')}
        />
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Field
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM / YY"
            maxLength={7}
            figures
            {...field('expiry')}
          />
          <Field
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="3 digits on the back"
            maxLength={4}
            figures
            {...field('cvc')}
          />
        </div>

        {/* A different billing address is taken by phone, so it stays ticked here. */}
        <label className="flex items-center gap-2.5 text-sm">
          <Checkbox
            checked
            aria-disabled="true"
            aria-describedby="billing-note"
            onChange={() => {}}
            onClick={(e) => e.preventDefault()}
          />
          Billing address is {billingAddress}
          <span id="billing-note" className="sr-only">
            To use a different billing address, talk to our team.
          </span>
        </label>

        <p className="sr-only" role="status" aria-live="polite">
          {processing ? 'Taking your payment. Please wait.' : ''}
        </p>

        {failed && state.payment?.error && (
          <div ref={failureRef} tabIndex={-1} className="scroll-my-24 rounded-xl focus:outline-none">
            <Note tone="alert" role="alert" title={FAILED_TITLE}>
              {withoutTitle(state.payment.error)}
              <span className="mt-1.5 block text-[13px] text-slate">
                Your accepted quote of {formatMoney(monthly)} a month and the card details you entered are still here.
                Trying again can&rsquo;t charge you twice.
              </span>
            </Note>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <Button type="submit" busy={processing} busyLabel="Taking payment…" disabled={paid}>
            {failed ? `Try again: pay ${formatMoney(monthly)}` : `Pay ${formatMoney(monthly)} and start cover`}
          </Button>
          {!processing && !paid && (
            <ButtonLink href={STEP_PATHS.review} variant="secondary">
              Back to quote
            </ButtonLink>
          )}
        </div>
        <p className="m-0 text-[13px] leading-[1.55] text-muted">
          Your card is charged once, even if you press twice or lose connection. Then {formatMoney(monthly)} on the{' '}
          {day} of each month.
        </p>
      </Card>
    </StepLayout>
  );
}
