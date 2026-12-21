'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { cx } from './cx';
import { PhoneIcon, TickIcon } from './icons';

/** Short answers to what people ask most while buying. All from the copy elsewhere in the app. */
const QUICK_ANSWERS = [
  'Cancel within 14 days for a full refund, as long as you haven’t claimed.',
  'Change your cover any time, with no admin fee.',
  'Your team size affects your price. Your cover doesn’t change.',
] as const;

/**
 * "Help" in the top bar: a button that opens a small panel with how to reach a person and a few
 * quick answers. Escape, a click outside or the button closes it; Escape puts focus back on the
 * button.
 */
export function HelpMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    // On a phone the panel hangs from the whole top bar (the nearest positioned box), edge to edge
    // inside the page margins; from sm up it hangs from the button, right edges aligned.
    <div ref={rootRef} className="sm:relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          'inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 sm:px-2.5 font-medium text-keel-blue hover:bg-harbour',
          open && 'bg-harbour',
        )}
      >
        Help
        <svg
          aria-hidden="true"
          width="12"
          height="12"
          viewBox="0 0 12 12"
          className={cx('motion-safe:transition-transform motion-safe:duration-150', open && 'rotate-180')}
        >
          <path
            d="M3 4.5 6 7.5 9 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div
        id={panelId}
        role="region"
        aria-label="Get help"
        hidden={!open}
        className={cx(
          'absolute top-[calc(100%+10px)] right-0 z-50 w-[320px] max-sm:top-full max-sm:right-4 max-sm:left-4 max-sm:w-auto overflow-hidden rounded-2xl border border-line bg-surface text-left text-ink shadow-[0_18px_40px_-12px_rgb(11_31_58/0.35)]',
          'motion-safe:transition-[opacity,translate] motion-safe:duration-150 motion-safe:starting:-translate-y-1 motion-safe:starting:opacity-0',
        )}
      >
        <div className="flex items-center gap-3 bg-navy px-4 py-4 text-white">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-white/10"
          >
            <PhoneIcon size={16} />
          </span>
          <span className="flex flex-col gap-0.5">
            <strong className="text-sm font-semibold">Talk to a real person</strong>
            <span className="text-[13px] text-navy-text">Weekdays 8am to 6pm, UK based</span>
          </span>
        </div>
        <div className="flex flex-col gap-3 px-4 py-4">
          <p className="m-0 text-[13px] font-semibold text-ink">Quick answers</p>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
            {QUICK_ANSWERS.map((a) => (
              <li key={a} className="flex items-start gap-2.5 text-[13px] leading-normal text-note-text">
                <TickIcon size={14} className="mt-0.5 flex-none text-keel-blue" />
                {a}
              </li>
            ))}
          </ul>
        </div>
        <p className="m-0 border-t border-line bg-page px-4 py-3 text-[13px] text-slate">
          Already covered? Our claims line is open any time of day.
        </p>
      </div>
    </div>
  );
}
