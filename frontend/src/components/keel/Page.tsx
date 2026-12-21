'use client';

import { useEffect, useRef } from 'react';
import { cx } from './cx';
import { AlertIcon, ClockIcon, InfoIcon, TickIcon, WarningIcon } from './icons';

/**
 * The page's one h1. Takes focus when the page opens, so screen readers announce the new step
 * (no ring: see globals.css).
 */
export function PageHeading({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <h1 ref={ref} tabIndex={-1} className={cx('m-0 text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[30px]', className)}>
      {children}
    </h1>
  );
}

/**
 * The quiet line above a step's heading. "Step 2 of 5 · about 2 minutes" becomes "Step 2 of 5" in
 * Keel Blue, a small dot, then "About 2 minutes" in muted grey beside a clock. Anything after the
 * dot that repeats the heading (as on "Check your answers") is dropped.
 */
function Kicker({ kicker, title }: { kicker: React.ReactNode; title: React.ReactNode }) {
  const [lead, ...more] = typeof kicker === 'string' ? kicker.split(' · ') : [kicker];
  let detail = more.join(' · ');
  if (typeof title === 'string' && detail.toLowerCase() === title.toLowerCase()) detail = '';
  return (
    <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-none">
      <span className="font-medium text-keel-blue">{lead}</span>
      {detail && (
        <>
          <span aria-hidden="true" className="size-[3px] rounded-full bg-tick-border" />
          <span className="inline-flex items-center gap-1 text-muted">
            {/^about /i.test(detail) && <ClockIcon size={12} />}
            {detail.charAt(0).toUpperCase() + detail.slice(1)}
          </span>
        </>
      )}
    </p>
  );
}

/** The kicker line, the heading, and a line of introduction. */
export function StepIntro({ kicker, title, children }: { kicker?: React.ReactNode; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {kicker && <Kicker kicker={kicker} title={title} />}
      <PageHeading>{title}</PageHeading>
      {children && <p className="m-0 max-w-[640px] text-[15px] leading-[1.55] text-slate">{children}</p>}
    </div>
  );
}

/**
 * The page body under the waterline: a flexible main column and a 300px aside, 32px apart. The
 * aside drops under the main column when there isn't room for both.
 */
export function StepLayout({ children, aside, className }: { children: React.ReactNode; aside?: React.ReactNode; className?: string }) {
  return (
    <div className={cx('mx-auto flex w-full max-w-[1200px] flex-wrap items-start gap-8 px-4 pt-8 pb-16 sm:px-6', className)}>
      <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-6">{children}</div>
      {aside && <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">{aside}</aside>}
    </div>
  );
}

/** One centred column, for pages without an aside. */
export function SingleColumn({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx('mx-auto flex w-full max-w-[880px] flex-col gap-6 px-4 pt-8 pb-16 sm:px-6', className)}>{children}</div>;
}

/** A form section's legend: a harbour icon tile and a 16px heading. */
export function SectionLegend({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <legend className="float-left mb-4 flex w-full items-center gap-2.5 p-0 text-[15px] font-semibold">
      <span aria-hidden="true" className="flex size-7 flex-none items-center justify-center rounded-lg bg-harbour text-keel-blue">
        {icon}
      </span>
      {children}
    </legend>
  );
}

/** A fieldset in a form card. Every section after the first is ruled off from the one above. */
export function FormSection({ legend, icon, first, children }: { legend: string; icon: React.ReactNode; first?: boolean; children: React.ReactNode }) {
  return (
    <fieldset className={cx('m-0 min-w-0 border-0 p-0', !first && 'border-t border-line pt-6')}>
      <SectionLegend icon={icon}>{legend}</SectionLegend>
      <div className="clear-both flex flex-col gap-4">{children}</div>
    </fieldset>
  );
}

type NoteTone = 'info' | 'warning' | 'success' | 'alert';

const noteTones: Record<NoteTone, { box: string; icon: React.ReactNode }> = {
  info: { box: 'border-keel-blue/20 bg-harbour text-note-text', icon: <InfoIcon className="mt-0.5 flex-none text-keel-blue" /> },
  warning: { box: 'border-amber-line bg-amber-soft text-amber-text', icon: <WarningIcon className="mt-px flex-none text-amber" /> },
  success: { box: 'border-steady-line bg-steady-soft text-steady-text', icon: <TickIcon className="mt-0.5 flex-none text-steady" /> },
  alert: { box: 'border-alert-line bg-alert-soft text-alert', icon: <AlertIcon size={16} className="mt-0.5 flex-none text-alert" /> },
};

/**
 * A boxed note: "Why we ask" and other information (info: blue, plain "i"), a warning such as an
 * out-of-date price (warning: orange, triangle; orange is kept for warnings), "Price confirmed"
 * (success) or a failure (alert). `title` is set in bold, run into the text.
 */
export function Note({
  tone = 'info',
  title,
  children,
  role,
  id,
  className,
  action,
}: {
  tone?: NoteTone;
  title?: React.ReactNode;
  children?: React.ReactNode;
  role?: 'status' | 'alert';
  id?: string;
  className?: string;
  action?: React.ReactNode;
}) {
  const t = noteTones[tone];
  return (
    <div id={id} role={role} className={cx('flex items-start gap-2.5 rounded-xl border px-3.5 py-3', t.box, className)}>
      {t.icon}
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <p className="m-0 text-sm leading-[1.55]">
          {title && <strong className="font-semibold">{title}</strong>}
          {title && children ? ' ' : null}
          {children}
        </p>
        {action}
      </div>
    </div>
  );
}

/**
 * Shown on submit when anything is wrong. Takes focus when it appears (callers key it by attempt)
 * and links to each field, then updates in place as fields are fixed.
 */
export function ErrorSummary({ errors, labels }: { errors: Record<string, string | undefined>; labels?: Record<string, string> }) {
  const ref = useRef<HTMLDivElement>(null);
  const entries = Object.entries(errors).filter(([, v]) => v) as [string, string][];
  useEffect(() => {
    ref.current?.focus();
  }, []);
  if (!entries.length) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-summary-title"
      className="rounded-xl border-[1.5px] border-alert bg-alert-soft px-4 py-3.5"
    >
      <h2 id="error-summary-title" className="m-0 flex items-center gap-2 text-base font-semibold text-alert">
        <AlertIcon size={16} />
        {entries.length === 1 ? 'There is a problem' : `There are ${entries.length} problems`}
      </h2>
      <ul className="mt-2 mb-0 flex list-none flex-col gap-1 p-0 text-sm">
        {entries.map(([field, message]) => (
          <li key={field}>
            <a href={`#field-${field}`} className="font-medium text-alert underline underline-offset-2" onClick={(e) => focusField(e, field)}>
              {labels?.[field] ? `${labels[field]}: ` : ''}
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function focusField(e: React.MouseEvent, field: string) {
  const el = document.getElementById(`field-${field}`);
  if (!el) return;
  e.preventDefault();
  const target = el.matches('input, textarea, select') ? el : el.querySelector<HTMLElement>('input:not(:disabled), textarea, select');
  (target ?? el).focus();
  el.scrollIntoView({ block: 'center' });
}

/** A label and value row, as in the "What we priced" card. */
export function DetailList({ rows, tone = 'light' }: { rows: { label: React.ReactNode; value: React.ReactNode }[]; tone?: 'light' | 'navy' }) {
  return (
    <dl className="m-0 flex flex-col gap-2.5 text-sm">
      {rows.map((r, i) => (
        <div key={i} className="flex justify-between gap-3">
          <dt className={tone === 'navy' ? 'text-navy-text' : 'text-slate'}>{r.label}</dt>
          <dd className="m-0 text-right tabular-nums">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
