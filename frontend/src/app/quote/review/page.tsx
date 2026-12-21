'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { EDITABLE_ANSWERS, EditAnswersDialog, type EditAnswersHandle } from '@/components/EditAnswersDialog';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  DetailList,
  DocLink,
  ErrorSummary,
  FieldError,
  HelpCard,
  NavyCard,
  Note,
  PageHeading,
  PriceBreakdown,
  StepLayout,
  TextButton,
  TrustCard,
  TrustTicks,
} from '@/components/keel';
import { cx } from '@/components/keel/cx';
import { ClockIcon, CoveredIcon } from '@/components/keel/icons';
import { CHECKOUT, COVER, PREMISES_OPTIONS, priceBreakdownFor } from '@/data/fixtures';
import { formatMoney, formatShortDate } from '@/lib/format';
import {
  STEP_PATHS,
  acceptanceIsCurrent,
  checkoutBlockReason,
  coverDates,
  priceChangeReason,
  quoteReference,
  tradeLabel,
} from '@/journey/selectors';
import { parseMoneyToPence } from '@/journey/schemas';
import type { AnswersDraft } from '@/journey/types';
import { useStep } from '@/journey/useStep';

const DOCS_BY_EMAIL = 'We’ll email your policy summary and wording with your other documents as soon as you buy. Want them now? Talk to our team, weekdays 8am to 6pm.';

export default function ReviewPage() {
  const { state, ops, reachable } = useStep('review');
  const router = useRouter();
  const editRef = useRef<EditAnswersHandle>(null);
  const [notice, setNotice] = useState<string>();
  const [docNote, setDocNote] = useState(false);
  // Ticked already if this exact version was accepted before (coming back from checkout).
  const [agreed, setAgreed] = useState(() => acceptanceIsCurrent(state));
  const [attempt, setAttempt] = useState(0);
  const [acceptError, setAcceptError] = useState<string>();

  if (!reachable || !state.quote || state.quote.monthlyPence === undefined) return null;

  const q = state.quote;
  const price = q.monthlyPence!;
  const a = state.answers;
  const dates = coverDates(a);
  const reason = priceChangeReason(state);
  const ready = q.status === 'ready';
  const stale = q.status === 'stale';
  const recalculating = q.status === 'recalculating';
  const blocked = ready ? undefined : checkoutBlockReason(state);
  const breakdown = priceBreakdownFor(q.employees);
  const turnover = parseMoneyToPence(a.turnover);
  const bakery = /bak/i.test(a.activity);

  const openEdit = () => editRef.current?.open();

  const onSave = async (next: AnswersDraft) => {
    setNotice(undefined);
    // Details that don't affect the price are saved straight away. The employee count goes
    // through the recalculation, which saves it, reprices, and explains the change.
    const details: Partial<AnswersDraft> = {};
    for (const key of EDITABLE_ANSWERS) {
      if (key !== 'employees' && next[key] !== a[key]) Object.assign(details, { [key]: next[key] });
    }
    const detailsChanged = Object.keys(details).length > 0;
    if (detailsChanged) ops.saveAnswers(details);
    // Any edit clears the acceptance, so the box starts unticked again.
    if (detailsChanged || next.employees.trim() !== a.employees.trim()) setAgreed(false);
    // The drawer is usually opened from the bottom of the page: bring the price back into view,
    // so the update (or the note saying nothing changed) happens where the customer can see it.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('price')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    const repriced = await ops.changeEmployees(next.employees);
    if (!repriced) {
      setNotice(detailsChanged ? 'Your details are updated. Your price hasn’t changed.' : 'Nothing changed. Your quote is as it was.');
    }
  };

  const accept = (e: React.FormEvent) => {
    e.preventDefault();
    setAttempt((n) => n + 1);
    if (!ready) return;
    if (!agreed) {
      setAcceptError('Tick the box to accept this quote before you pay.');
      return;
    }
    setAcceptError(undefined);
    ops.accept();
    router.push(STEP_PATHS.checkout);
  };

  // One live region announces every price change, so screen-reader users hear the result.
  const liveMessage = recalculating
    ? `Updating your price for ${a.employees.trim()} employees.`
    : stale
      ? `We couldn't update your price. Your price of ${formatMoney(price)} is out of date.`
      : (notice ?? (reason ? `Your price is now ${formatMoney(price)} a month. ${reason.headline} ${reason.detail}` : ''));

  return (
    <>
      <p className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </p>
      <StepLayout
        aside={
          <>
            <Card className="flex flex-col gap-4 p-6" aria-labelledby="priced-title">
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="priced-title" className="m-0 text-base font-semibold">
                  What we priced
                </h2>
                <TextButton onClick={openEdit} disabled={recalculating} className="!text-sm disabled:opacity-60">
                  Edit<span className="sr-only"> your answers</span>
                </TextButton>
              </div>
              <DetailList
                rows={[
                  { label: 'Trade', value: <span className="font-medium">{tradeLabel(a.activity)}</span> },
                  { label: 'Premises', value: <span className="font-medium">{PREMISES_OPTIONS.find((o) => o.value === a.premises)?.label ?? 'Not answered'}</span> },
                  {
                    label: 'Employees',
                    value: (
                      <span className="inline-flex flex-wrap items-center justify-end gap-2 font-medium">
                        {stale && <Badge variant="stale">Not priced yet</Badge>}
                        {a.employees.trim()}
                      </span>
                    ),
                  },
                  {
                    label: 'Turnover',
                    value: <span className="font-medium">{turnover !== undefined ? formatMoney(turnover) : a.turnover}</span>,
                  },
                  { label: 'Trading since', value: <span className="font-medium">{a.tradingSince}</span> },
                  { label: 'Claims, last 5 years', value: <span className="font-medium">None</span> },
                ]}
              />
            </Card>
            <TrustCard />
            <HelpCard />
          </>
        }
      >
        <div className="flex flex-col gap-6">
          {/* The price */}
          <NavyCard id="price" aria-labelledby="quote-title" className={cx('scroll-mt-24 transition-opacity duration-200', !ready && 'opacity-75')}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-navy-label tabular-nums">
                  Quote {quoteReference(q.id)} · version {q.version}
                </span>
                <PageHeading className="!text-[26px] text-white">
                  <span id="quote-title">
                    {a.businessName}, {a.town}
                  </span>
                </PageHeading>
              </div>
              {ready && <Badge variant="active">Ready to buy</Badge>}
              {stale && <Badge variant="stale">Out of date</Badge>}
              {recalculating && <Badge variant="active" icon={<Spinner size={12} />}>Updating</Badge>}
            </div>

            <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
              <p className="m-0 flex items-baseline gap-3">
                <span
                  className={cx(
                    'text-[64px] leading-[0.9] font-semibold tracking-[-0.045em] tabular-nums sm:text-[88px]',
                    stale && 'line-through decoration-[3px]',
                  )}
                >
                  {stale && <span className="sr-only">Out of date price: </span>}
                  {formatMoney(price)}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-lg text-navy-soft">a month</span>
                  <span className="text-[13px] text-navy-label tabular-nums">
                    {formatMoney(price * CHECKOUT.instalments)} a year · IPT included
                  </span>
                </span>
              </p>
              <p className="m-0 flex flex-col gap-1 pb-1.5 sm:items-end">
                <span className="text-[13px] text-navy-label">Cover runs</span>
                <span className="text-[15px] font-medium tabular-nums">
                  {formatShortDate(dates.start)} to {formatShortDate(dates.end)}
                </span>
              </p>
            </div>
            {reason && (
              <PriceChange
                previousPence={q.previousMonthlyPence!}
                changed={q.previousMonthlyPence !== price}
                previousEmployees={q.previousEmployees}
                reason={reason}
              />
            )}
            <TrustTicks className="mt-6" />
          </NavyCard>

          {recalculating && (
            <Note title={<span className="inline-flex items-center gap-2"><Spinner /> Updating your price for {a.employees.trim()} employees.</span>}>
              Your cover stays the same. This takes a couple of seconds.
            </Note>
          )}

          {stale && (
            <Note
              tone="warning"
              role="alert"
              title="This price is out of date."
              action={
                <div>
                  <Button variant="secondary" arrow={false} onClick={() => void ops.retryRecalculation()}>
                    Try again
                  </Button>
                </div>
              }
            >
              {q.error} This price was for {q.employees} employees. You told us you have {a.employees.trim()}, and we&rsquo;ve
              kept that. You can&rsquo;t buy until we&rsquo;ve updated the price.
            </Note>
          )}

          {notice && ready && <Note role="status">{notice}</Note>}

          {/* Where the money goes */}
          {breakdown && (
            <Card className={cx('flex flex-col gap-5 px-6 py-8 sm:px-10', !ready && 'opacity-60')} aria-labelledby="breakdown-title">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="breakdown-title" className="m-0 text-lg font-semibold">
                  Where your {formatMoney(q.monthlyPence!)} goes
                </h2>
                <span className="text-[13px] text-slate">Nothing hidden. Every pound accounted for.</span>
              </div>
              <PriceBreakdown breakdown={breakdown} />
            </Card>
          )}

          {/* The cover */}
          <Card className="flex flex-col gap-5 px-6 py-8 sm:px-10" aria-labelledby="covered-title">
            <h2 id="covered-title" className="m-0 text-lg font-semibold">
              What you&rsquo;re covered for
            </h2>
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
              <CoverTile
                title="Public liability"
                lead="Up to"
                figure={formatMoney(COVER.publicLiabilityLimitPence)}
                description={`If a customer is hurt or their property is damaged because of your ${bakery ? 'bakery' : 'business'}, we cover their claim and your legal costs.`}
              />
              <CoverTile
                title="Business equipment"
                lead="Up to"
                figure={formatMoney(COVER.equipmentCoverPence)}
                extra={`${formatMoney(COVER.equipmentExcessPence)} excess`}
                description={`${bakery ? 'Ovens, mixers and tills' : 'Your tools, machines and tills'} if they're stolen or damaged. You pay the first ${formatMoney(COVER.equipmentExcessPence)} of each claim.`}
              />
            </ul>
            <ExclusionRow title="Stock spoilage">
              If a fridge or freezer fails and food spoils, this policy won&rsquo;t pay for the lost stock.{' '}
              <span className="text-muted">Not included in this policy.</span>
            </ExclusionRow>
          </Card>

          {/* Accept */}
          <Card as="form" noValidate onSubmit={accept} className="flex flex-col gap-5 px-6 py-8 sm:px-10" aria-labelledby="buy-title">
            <h2 id="buy-title" className="m-0 text-lg font-semibold">
              Before you buy
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <DocLink name="Policy summary" meta="IPID · 2 pages" onClick={() => setDocNote(true)} />
              <DocLink name="Policy wording" meta="PDF · 24 pages" onClick={() => setDocNote(true)} />
              <DocLink name="Statement of fact" meta="Your answers" onClick={openEdit} />
            </div>
            {docNote && <Note role="status">{DOCS_BY_EMAIL}</Note>}

            {state.reacceptNeeded && ready && (
              <Note role="status" title="You changed your details.">
                Please check and accept your quote again.
              </Note>
            )}

            <ErrorSummary key={attempt} errors={{ accept: acceptError }} />

            <div id="field-accept" className="flex flex-col gap-1.5">
              <label
                className={cx(
                  'flex items-start gap-3 rounded-xl border bg-[var(--page-base)] p-4',
                  acceptError ? 'border-[1.5px] border-alert' : 'border-line',
                  ready ? 'cursor-pointer' : 'cursor-default',
                )}
              >
                <Checkbox
                  checked={agreed && ready}
                  disabled={!ready}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    if (e.target.checked) setAcceptError(undefined);
                  }}
                  aria-invalid={acceptError ? true : undefined}
                  aria-describedby={acceptError ? 'accept-error' : undefined}
                  className="mt-px"
                />
                <span className="text-sm leading-[1.55]">
                  {ready ? (
                    <>
                      I&rsquo;ve checked my details and accept this quote:{' '}
                      <strong className="font-semibold tabular-nums">
                        {formatMoney(price)} a month for {q.employees} employees
                      </strong>{' '}
                      (version {q.version}). If I change anything, I&rsquo;ll be asked to accept again.
                    </>
                  ) : (
                    <span className="text-slate">You can accept your quote once we&rsquo;ve updated the price.</span>
                  )}
                </span>
              </label>
              <FieldError id="accept-error">{acceptError}</FieldError>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={!ready} aria-describedby={blocked ? 'buy-blocked' : undefined}>
                Accept and continue to payment
              </Button>
              <Button type="button" variant="secondary" onClick={openEdit} disabled={recalculating}>
                Change answers
              </Button>
            </div>
            {blocked && (
              <p id="buy-blocked" className="m-0 flex items-center gap-2 text-sm text-amber-text">
                <ClockIcon /> {blocked}
              </p>
            )}
            <p className="m-0 text-[13px] leading-[1.55] text-muted">
              Changed your mind? Cancel within 14 days for a full refund, as long as you haven&rsquo;t claimed.
            </p>
          </Card>
        </div>
      </StepLayout>

      <EditAnswersDialog ref={editRef} answers={a} onSave={(next) => void onSave(next)} />
    </>
  );
}

/**
 * Under the price after a change: the old price struck through, then what changed and why, so the
 * new price and the reason for it read as one.
 */
function PriceChange({
  previousPence,
  changed,
  previousEmployees,
  reason,
}: {
  previousPence: number;
  changed: boolean;
  previousEmployees?: number;
  reason: { headline: string; detail: string };
}) {
  return (
    <div className="mt-6 flex flex-col gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3.5 sm:px-5">
      <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="inline-flex h-6 items-center rounded-full bg-white px-2.5 text-xs font-semibold text-navy">Updated</span>
        <strong className="text-[15px] font-semibold">{reason.headline}</strong>
        {changed && (
          <span className="text-[15px] text-navy-label tabular-nums">
            Was <s className="decoration-2">{formatMoney(previousPence)}</s> a month
            {previousEmployees !== undefined && <> for {previousEmployees} employees</>}
          </span>
        )}
      </p>
      <p className="m-0 text-sm leading-[1.55] text-navy-text">{reason.detail}</p>
    </div>
  );
}

/** One cover the customer is buying: what it is, its headline figure, and what it pays for. */
function CoverTile({
  title,
  lead,
  figure,
  extra,
  description,
}: {
  title: string;
  lead: string;
  figure: string;
  extra?: string;
  description: string;
}) {
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-line bg-surface-muted/60 p-5">
      <div className="flex items-center gap-2.5">
        <CoveredIcon size={20} className="flex-none" />
        <h3 className="m-0 text-[15px] font-semibold">
          <span className="sr-only">Covered: </span>
          {title}
        </h3>
      </div>
      <p className="m-0 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-[13px] text-slate">{lead}</span>
        <span className="text-2xl font-semibold tracking-tight tabular-nums">{figure}</span>
        {extra && (
          <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-xs font-medium text-slate tabular-nums">
            {extra}
          </span>
        )}
      </p>
      <p className="m-0 text-sm leading-[1.55] text-slate">{description}</p>
    </li>
  );
}

/** Something this policy doesn't cover: set apart, quieter than the covers above it. */
function ExclusionRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-dashed border-tick-border px-5 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 text-[15px] font-semibold">
          <span className="sr-only">Not covered: </span>
          {title}
        </h3>
        <Badge variant="not-covered">Not covered</Badge>
      </div>
      <p className="m-0 text-sm leading-[1.55] text-slate">{children}</p>
    </div>
  );
}

function Spinner({ size = 14 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 16 16" className="motion-safe:animate-spin">
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M8 2a6 6 0 0 1 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
