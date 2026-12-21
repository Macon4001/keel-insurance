'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { REFERRAL, STORY, TEST_CARDS } from '@/data/fixtures';
import { useJourney } from '@/journey/JourneyProvider';
import { useStartOver } from '@/journey/useStartOver';
import type { AnswersDraft } from '@/journey/types';
import { API_URL, type FailKind } from '@/services';
import { Checkbox } from '@/components/keel/Checkbox';
import { cx } from '@/components/keel/cx';
import { useDemo } from './DemoProvider';

const FAIL_LABELS: Record<FailKind, string> = {
  quote: 'Fail the next quote generation',
  recalc: 'Fail the next recalculation',
  payment: 'Fail the next payment',
};

const turnoverText = (STORY.turnoverPence / 100).toLocaleString('en-GB');

/** The story's answers for each step, so reviewers can move quickly. Employees starts at 2. */
const STORY_FILL: Record<string, Partial<AnswersDraft>> = {
  '/quote/activity': { activity: STORY.activity },
  '/quote/business': {
    businessName: STORY.businessName,
    addressLine1: STORY.addressLine1,
    town: STORY.town,
    postcode: STORY.postcode,
    contactName: STORY.contactName,
    email: STORY.email,
    tradingSince: STORY.tradingSince,
    turnover: turnoverText,
  },
  '/quote/cover': { coverPublicLiability: true, coverEquipment: true },
  '/quote/details': {
    premises: STORY.premises,
    employees: String(STORY.employeesFirst),
    previousClaims: STORY.previousClaims,
    startDate: STORY.startDate,
  },
};

export const FILL_CARD_EVENT = 'keel:fill-test-card';

export function DemoControls() {
  const pathname = usePathname();
  // The panel stays open only on the page where it was opened, so it never covers the next step's
  // buttons on a phone. An armed failure shows on the collapsed button instead.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (fn: (o: boolean) => boolean) => setOpenOn(fn(open) ? pathname : null);
  const [apiStatus, setApiStatus] = useState<'checking' | 'up' | 'down'>('checking');
  const { flags, setFlag, clear } = useDemo();
  const { ops } = useJourney();
  const router = useRouter();
  const startOver = useStartOver();

  // URL switches for reviewers: ?fail=quote|recalc|payment (comma-separated) and ?reset=1.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fail = params.get('fail');
    const reset = params.get('reset');
    if (!fail && !reset) return;
    if (reset === '1') {
      ops.startOver();
      router.replace('/quote/activity');
    }
    for (const kind of fail?.split(',') ?? []) {
      if (kind === 'quote' || kind === 'recalc' || kind === 'payment') setFlag(kind, true);
    }
    if (reset !== '1') {
      params.delete('fail');
      const query = params.toString();
      window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
    }
    // Run once on load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch(`${API_URL}/health`)
      .then((r) => !cancelled && setApiStatus(r.ok ? 'up' : 'down'))
      .catch(() => !cancelled && setApiStatus('down'));
    return () => {
      cancelled = true;
    };
  }, [open]);

  const fill = STORY_FILL[pathname];
  const armed = Object.values(flags).some(Boolean);
  const canFillCard = pathname === '/buy/checkout';

  return (
    <div
      className="no-print fixed right-3 bottom-3 z-40 max-w-[calc(100vw-1.5rem)] sm:right-5 sm:bottom-5"
    >
      <section
        aria-label="Demo controls"
        className={cx(
          'border border-line bg-surface text-ink shadow-card',
          // On a phone the closed button is a small round icon, so it hides as little of the page
          // as it can; it opens to the full panel.
          open ? 'rounded-xl' : 'rounded-full sm:rounded-xl',
        )}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls="demo-controls-panel"
          onClick={() => setOpen((o) => !o)}
          className={cx(
            'flex cursor-pointer items-center justify-between gap-4 text-[13px] font-semibold text-ink',
            open
              ? 'w-full px-4 py-3'
              : 'h-11 w-11 justify-center p-0 sm:h-auto sm:w-full sm:justify-between sm:px-4 sm:py-3',
          )}
        >
          <span className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cx(
                'inline-block h-2 w-2 rounded-full',
                armed ? 'bg-amber' : 'bg-keel-blue',
                !open && !armed && 'max-sm:hidden',
              )}
            />
            {!open && <SlidersIcon className="sm:hidden" />}
            <span className={cx(!open && 'max-sm:sr-only')}>Demo controls</span>
            {armed && <span className={cx('text-amber', !open && 'max-sm:sr-only')}>· failure armed</span>}
          </span>
          <span aria-hidden="true" className={cx(!open && 'max-sm:hidden')}>
            {open ? '−' : '+'}
          </span>
        </button>

        {open && (
          <div
            id="demo-controls-panel"
            className="max-h-[70dvh] w-[20rem] max-w-full overflow-y-auto border-t border-line px-4 pt-3 pb-4"
          >
            <p className="m-0 text-sm text-slate">
              For reviewers. Each failure happens once, then the retry succeeds.
            </p>
            <fieldset className="m-0 mt-3 space-y-2 border-0 p-0">
              <legend className="sr-only">One-off failures</legend>
              {(Object.keys(FAIL_LABELS) as FailKind[]).map((kind) => (
                <label key={kind} className="flex cursor-pointer items-start gap-3 text-sm">
                  <Checkbox
                    size="sm"
                    checked={flags[kind]}
                    onChange={(e) => setFlag(kind, e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    {FAIL_LABELS[kind]}
                    {flags[kind] && <span className="ml-2 text-xs font-semibold text-amber">Armed</span>}
                  </span>
                </label>
              ))}
            </fieldset>

            <section aria-labelledby="demo-cards-title" className="mt-4 border-t border-line pt-3">
              <h2 id="demo-cards-title" className="m-0 text-[13px] font-semibold">
                Test cards
              </h2>
              <ul className="m-0 mt-1 list-none space-y-1 p-0 text-sm">
                {[TEST_CARDS.success, TEST_CARDS.decline].map((c) => (
                  <li key={c.number}>
                    <span className="tabular-nums">{c.number}</span>{' '}
                    <span className="text-slate">{c.label}</span>
                  </li>
                ))}
              </ul>
              <p className="m-0 mt-1 text-sm text-slate">
                Any other valid card number also succeeds. {TEST_CARDS.expiryHint}. {TEST_CARDS.cvcHint}.
              </p>
              <p className="m-0 mt-2 text-sm text-slate">{REFERRAL.demoNote} Other counts are referred.</p>
            </section>

            <div className="mt-4 flex flex-col gap-2">
              {fill && (
                <button
                  type="button"
                  className="cursor-pointer rounded-[10px] border border-field bg-surface px-3 py-2 text-left text-sm font-medium hover:bg-harbour"
                  onClick={() => ops.saveAnswers(fill)}
                >
                  Fill this step with story answers
                </button>
              )}
              {canFillCard && (
                <button
                  type="button"
                  className="cursor-pointer rounded-[10px] border border-field bg-surface px-3 py-2 text-left text-sm font-medium hover:bg-harbour"
                  onClick={() => window.dispatchEvent(new Event(FILL_CARD_EVENT))}
                >
                  Fill the success test card
                </button>
              )}
              <button
                type="button"
                className="cursor-pointer rounded-[10px] border border-alert/40 bg-surface px-3 py-2 text-left text-sm font-medium text-alert hover:bg-alert-tint"
                onClick={() => startOver(clear)}
              >
                Start over (clear saved journey)
              </button>
            </div>

            <p className="m-0 mt-3 text-sm text-slate" role="status">
              API:{' '}
              {apiStatus === 'checking'
                ? 'checking…'
                : apiStatus === 'up'
                  ? 'connected'
                  : `not reachable at ${API_URL}`}
            </p>
            <p className="m-0 mt-1 text-sm text-slate">
              URL switches: <code>?fail=quote</code>, <code>?fail=recalc</code>, <code>?fail=payment</code>,{' '}
              <code>?reset=1</code>
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

/** Two sliders: the closed demo controls on a phone, with the warning dot beside them when a failure is armed. */
function SlidersIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className={cx('h-5 w-5', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M3 6h14M3 14h14" />
      <circle cx="7" cy="6" r="2" fill="var(--surface)" />
      <circle cx="13" cy="14" r="2" fill="var(--surface)" />
    </svg>
  );
}
