'use client';

import { forwardRef } from 'react';
import { cx } from './cx';
import { AlertIcon } from './icons';

type FieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'prefix'> & {
  /** Also sets the id, `field-<name>`, which the error summary links to. */
  name: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  /** Shown inside the input on the left, such as "£". */
  prefix?: string;
  /** Tabular figures, for numbers, postcodes and money. */
  figures?: boolean;
  className?: string;
};

/**
 * Label above at 14px, a 44px input (the height of a button) with a field border. Blue border and soft ring on focus. In
 * error: a red border, then an icon and the message underneath, tied to the input for screen
 * readers.
 */
export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { name, label, hint, error, prefix, figures, className, ...rest },
  ref,
) {
  const id = `field-${name}`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-[13px] leading-normal text-slate">
          {hint}
        </p>
      )}
      <div className="relative">
        {prefix && (
          <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[15px] leading-none text-muted">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx(
            'box-border h-11 w-full rounded-[10px] bg-field-bg px-3.5 text-[15px] text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-muted',
            'focus:border-keel-blue focus:shadow-focus focus:outline-none',
            error ? 'border-[1.5px] border-alert' : 'border border-field hover:border-tick-border',
            prefix && 'pl-[30px]',
            figures && 'tabular-nums',
          )}
          {...rest}
        />
      </div>
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
});

/**
 * The message under a field in error. Always in the page, so screen readers announce it the
 * moment it fills in.
 */
export function FieldError({ id, children }: { id: string; children?: React.ReactNode }) {
  return (
    <p id={id} aria-live="polite" className={cx('m-0 items-center gap-1.5 text-[13px] text-alert', children ? 'flex' : 'hidden')}>
      {children && (
        <>
          <AlertIcon className="flex-none" />
          {children}
        </>
      )}
    </p>
  );
}
