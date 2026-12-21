'use client';

import { useEffect, useRef } from 'react';
import { Button } from '@/components/keel';
import { cx } from '@/components/keel/cx';
import { DocIcon, InfoIcon, PersonIcon, PhoneIcon, ShopIcon, TrendIcon } from '@/components/keel/icons';
import { COVER } from '@/data/fixtures';
import { formatMoney } from '@/lib/format';

/** What a button on the dashboard asks for. Each opens the dialog with what's useful for it. */
export type PolicyAction =
  | { kind: 'change'; title: string; now: { label: string; value: string }; icon?: 'cover' | 'person' | 'shop' }
  | { kind: 'claim' }
  | { kind: 'document'; name: string; printable?: boolean };

/** About the policy, for the dialog's text: the reference to quote, where documents went. */
export type PolicyContext = { reference: string; email: string; issuedOn: string };

/**
 * The dialog behind every change, claim and document on the dashboard. A native modal dialog, so
 * focus moves into it, Escape closes it, and focus goes back to the button that opened it. On a
 * phone it rises from the bottom of the screen.
 */
export function PolicyActionDialog({
  action,
  context,
  onClose,
  onPrint,
}: {
  action: PolicyAction | null;
  context: PolicyContext;
  onClose: () => void;
  /** Prints the policy schedule (or saves it as a PDF). */
  onPrint: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (action && !dialog.open) dialog.showModal();
    if (!action && dialog.open) dialog.close();
  }, [action]);

  const head = action ? heading(action) : null;

  return (
    <dialog
      ref={ref}
      aria-labelledby="policy-action-title"
      aria-describedby="policy-action-lead"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={cx(
        'w-[min(480px,calc(100%-32px))] max-w-none overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-navy',
        'm-auto max-sm:mb-0 max-sm:w-full max-sm:rounded-b-none',
        'backdrop:bg-navy/45 backdrop:backdrop-blur-[2px]',
        // A short fade and rise on opening. Off for anyone who asks for less motion.
        'motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:starting:open:translate-y-2 motion-safe:starting:open:opacity-0',
      )}
    >
      {action && head && (
        <div className="flex flex-col">
          <div className="flex items-start gap-3.5 px-6 pt-6">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-harbour text-keel-blue"
            >
              {head.icon}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
              <h2 id="policy-action-title" className="m-0 text-lg leading-tight font-semibold">
                {head.title}
              </h2>
              <p id="policy-action-lead" className="m-0 text-sm leading-normal text-slate">
                {lead(action, context)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mt-1 -mr-2 flex h-9 w-9 flex-none cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-page hover:text-ink"
            >
              <CloseIcon />
            </button>
          </div>

          <div className="flex flex-col gap-4 px-6 pt-5 pb-6">
            {body(action, context, () => {
              onClose();
              onPrint();
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-page px-6 py-4">
            <span className="flex items-center gap-2 text-[13px] text-slate">
              <PhoneIcon size={15} className="flex-none text-keel-blue" />
              {action.kind === 'claim' ? 'Claims line open any time of day' : 'Weekdays 8am to 6pm, UK based'}
            </span>
            <div className="flex gap-2.5">
              <Button variant="secondary" arrow={false} onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}

function heading(action: PolicyAction): { title: string; icon: React.ReactNode } {
  switch (action.kind) {
    case 'change':
      return {
        title: action.title,
        icon:
          action.icon === 'person' ? (
            <PersonIcon size={18} />
          ) : action.icon === 'shop' ? (
            <ShopIcon size={18} />
          ) : (
            <TrendIcon size={18} />
          ),
      };
    case 'claim':
      return { title: 'Make a claim', icon: <PhoneIcon size={18} /> };
    case 'document':
      return { title: action.name, icon: <DocIcon size={18} /> };
  }
}

function lead(action: PolicyAction, c: PolicyContext): string {
  switch (action.kind) {
    case 'change':
      return 'Our team makes this change with you, on the phone.';
    case 'claim':
      return 'A claims handler takes you through it, step by step. You can call us any time of day.';
    case 'document':
      return action.name === 'All documents'
        ? `We emailed all your documents to ${c.email} on ${c.issuedOn}.`
        : `We emailed your ${action.name.replace(/ \(IPID\)$/, '').toLowerCase()} to ${c.email} on ${c.issuedOn}.`;
  }
}

function body(action: PolicyAction, c: PolicyContext, print: () => void): React.ReactNode {
  switch (action.kind) {
    case 'change':
      return (
        <>
          <dl className="m-0 flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 text-sm">
            <dt className="text-slate">{action.now.label} today</dt>
            <dd className="m-0 text-right font-medium tabular-nums">{action.now.value}</dd>
          </dl>
          <Steps
            items={[
              <>
                Call us and quote policy <strong className="font-semibold tabular-nums">{c.reference}</strong>.
              </>,
              'We show you the new price before anything changes.',
              'Nothing changes until you agree. We email your updated documents straight away.',
            ]}
          />
        </>
      );
    case 'claim':
      return (
        <>
          <p className="m-0 text-sm font-semibold">Have these ready</p>
          <Steps
            items={[
              <>
                Your policy number, <strong className="font-semibold tabular-nums">{c.reference}</strong>.
              </>,
              'When and where it happened, and what was damaged or who was hurt.',
              'Photos, receipts or a police reference, if you have them.',
            ]}
          />
          <p className="m-0 flex items-start gap-2 text-[13px] leading-normal text-slate">
            <InfoIcon size={14} className="mt-0.5 flex-none text-keel-blue" />
            For business equipment, you pay the first {formatMoney(COVER.equipmentExcessPence)} of each claim.
          </p>
        </>
      );
    case 'document':
      return action.printable ? (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-line px-4 py-4">
          <p className="m-0 text-sm leading-normal text-note-text">
            Print your policy schedule now, or save it as a PDF to keep with your records.
          </p>
          <Button arrow={false} onClick={print}>
            Print or save as PDF
          </Button>
        </div>
      ) : (
        <p className="m-0 text-sm leading-normal text-note-text">
          Need another copy? Our team can send one again, or you can print your policy schedule from Documents.
        </p>
      );
  }
}

/** A numbered list with Keel Blue number discs. */
function Steps({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="m-0 flex list-none flex-col gap-3 p-0">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3 text-sm leading-normal">
          <span
            aria-hidden="true"
            className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-harbour text-xs font-semibold text-keel-blue tabular-nums"
          >
            {i + 1}
          </span>
          <span className="pt-0.5">{item}</span>
        </li>
      ))}
    </ol>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 16 16">
      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
