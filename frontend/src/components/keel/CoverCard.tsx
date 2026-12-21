'use client';

import { useId } from 'react';
import { cx } from './cx';
import { TickIcon } from './icons';

/**
 * One cover: title, optional badge and description on the left; the price and a 24px tick box on
 * the right. Ticked, the card gets a 2px Keel Blue edge and its options (`children`) slide open
 * under the description; unticked, they slide shut and leave the page (inert, hidden from screen
 * readers). The edge, tick and price ease between states, and nothing moves for reduced motion.
 * The tick box is a real checkbox.
 *
 * A cover we can't quote online is `unavailable`: it has no tick box at all (a box that can't be
 * ticked only invites clicks), just a plain label saying how to get it, in its place.
 */
export function CoverCard({
  title,
  badge,
  description,
  price,
  checked = false,
  onChange,
  unavailable,
  headingLevel: H = 'h2',
  children,
}: {
  title: string;
  badge?: React.ReactNode;
  description: React.ReactNode;
  price?: React.ReactNode;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  /** How to get this cover instead, such as "Quote by phone". Replaces the tick box. */
  unavailable?: string;
  headingLevel?: 'h2' | 'h3';
  children?: React.ReactNode;
}) {
  const id = useId();
  const heading = (
    <span className="flex flex-wrap items-center gap-2.5">
      <H id={`${id}-title`} className="m-0 text-lg font-semibold">
        {title}
      </H>
      {badge}
    </span>
  );
  const text = <span className="max-w-[520px] text-sm leading-[1.55] text-slate">{description}</span>;

  if (unavailable) {
    return (
      <section
        aria-labelledby={`${id}-title`}
        className="flex flex-col gap-3 rounded-2xl border border-line bg-surface px-5 py-6 shadow-card sm:flex-row sm:items-start sm:gap-4 sm:px-8 sm:py-7"
      >
        <div className="flex flex-1 flex-col gap-1.5">
          {heading}
          {text}
        </div>
        <span className="inline-flex h-7 flex-none items-center self-start rounded-full sm:mt-0.5 border border-line bg-page px-3 text-xs font-medium whitespace-nowrap text-muted">
          {unavailable}
        </span>
      </section>
    );
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cx(
        'flex flex-col rounded-2xl border bg-surface px-5 py-6 shadow-card sm:px-8 sm:py-7',
        'motion-safe:transition-[border-color,box-shadow] motion-safe:duration-200',
        // The second pixel of the ticked edge is an inset ring, so the card never changes size.
        checked ? 'border-keel-blue ring-1 ring-keel-blue ring-inset' : 'border-line',
      )}
    >
      <label htmlFor={id} className="flex cursor-pointer items-start gap-4">
        <span className="flex flex-1 flex-col gap-1.5">
          {heading}
          {text}
        </span>
        {price !== undefined && (
          <span
            className={cx(
              'mt-0.5 flex-none text-[15px] font-semibold tabular-nums motion-safe:transition-colors motion-safe:duration-200',
              checked ? 'text-ink' : 'text-slate',
            )}
          >
            {price}
          </span>
        )}
        <span className="relative flex-none">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange?.(e.target.checked)}
            // Transparent, over the drawn box: the real control takes the click and the focus.
            className="peer absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0"
          />
          <TickBox checked={checked} />
        </span>
      </label>
      {children && (
        <div
          inert={!checked}
          aria-hidden={!checked || undefined}
          className={cx(
            'grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-out',
            checked ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
          )}
        >
          {/* The extra pixels each side keep the options' focus ring clear of the clipping edge. */}
          <div className="-m-1 min-h-0 overflow-hidden p-1">
            <div className="pt-[18px]">{children}</div>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * The drawn box for a transparent checkbox. Place it straight after the `peer` input so it shows
 * the input's focus ring.
 */
function TickBox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        // Clicks pass through to the checkbox underneath, even while the tick animates.
        'pointer-events-none mt-px box-border flex h-6 w-6 flex-none items-center justify-center rounded-md border-[1.5px] text-on-blue',
        'motion-safe:transition-[background-color,border-color] motion-safe:duration-150',
        'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-keel-blue',
        checked ? 'border-keel-blue bg-keel-blue' : 'border-tick-border bg-field-bg',
      )}
    >
      <TickIcon
        size={14}
        strokeWidth={2.4}
        className={cx(
          'motion-safe:transition-[opacity,scale] motion-safe:duration-200 motion-safe:ease-out',
          checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
        )}
      />
    </span>
  );
}
