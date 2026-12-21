'use client';

import { cx } from './cx';
import { FieldError } from './Field';

/** Shown on every option we can't quote online: the customer can still get it, by talking to us. */
export const BY_PHONE = 'Quote by phone';

export type Option<T extends string> = {
  value: T;
  /** The value, such as "£1m". */
  label: string;
  /** The sub-label, such as "Most bakeries". Replaced by "Quote by phone" when disabled. */
  sub?: string;
  disabled?: boolean;
};

/**
 * A segmented radio group: 52px options, each a value over a sub-label. The selected one has a
 * 2px Keel Blue border on a harbour fill. Options outside the fixtures are passed as `disabled`:
 * they stay visible, can't be chosen, and say to quote by phone.
 */
export function OptionGroup<T extends string>({
  name,
  legend,
  caption,
  options,
  value,
  onChange,
  error,
  size = 'sm',
}: {
  /** Also sets the id, `field-<name>`, which the error summary links to. */
  name: string;
  legend: React.ReactNode;
  caption?: React.ReactNode;
  options: readonly Option<T>[];
  /** Empty until the customer chooses. */
  value: T | '';
  onChange?: (value: T) => void;
  error?: string;
  /** `sm` for an option inside a card ("How much cover?"); `md` for a question on its own. */
  size?: 'sm' | 'md';
}) {
  const id = `field-${name}`;
  const describedBy = [caption && `${id}-caption`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset id={id} className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0" aria-describedby={describedBy}>
      <legend className={cx('mb-1.5 p-0 font-medium text-ink', size === 'md' ? 'text-sm' : 'text-[13px]')}>{legend}</legend>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-2">
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <label
              key={o.value}
              className={cx(
                'relative flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-[10px] text-center',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-keel-blue',
                selected
                  ? 'border-2 border-keel-blue bg-harbour'
                  : o.disabled
                    ? 'cursor-not-allowed border border-line bg-page'
                    : error
                      ? 'cursor-pointer border-[1.5px] border-alert bg-field-bg'
                      : 'cursor-pointer border border-field bg-field-bg hover:border-tick-border',
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={selected}
                disabled={o.disabled}
                onChange={() => onChange?.(o.value)}
                // Transparent, over the whole option: the real control takes the click and the focus.
                className="absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
              />
              <span className={cx('text-[15px] font-semibold tabular-nums', o.disabled && !selected ? 'text-muted' : 'text-ink')}>
                {o.label}
              </span>
              <span className={cx('text-xs', selected ? 'text-keel-blue' : 'text-muted')}>
                {o.disabled ? BY_PHONE : o.sub}
              </span>
            </label>
          );
        })}
      </div>
      <FieldError id={`${id}-error`}>{error}</FieldError>
      {caption && (
        <p id={`${id}-caption`} className="m-0 text-[13px] text-slate">
          {caption}
        </p>
      )}
    </fieldset>
  );
}
