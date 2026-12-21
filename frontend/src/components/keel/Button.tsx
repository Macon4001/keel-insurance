import Link from 'next/link';
import { cx } from './cx';
import { ArrowIcon } from './icons';

type Variant = 'primary' | 'secondary';

/**
 * Compact, like the Demo controls button: 44px tall (still a full touch target), 14px semibold
 * text, 12px corners, a hairline border and the card's soft shadow.
 */
const base =
  'inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 text-sm leading-none font-semibold whitespace-nowrap no-underline shadow-card transition-[background-color,box-shadow,border-color] duration-150 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none aria-disabled:cursor-not-allowed';

const variants: Record<Variant, string> = {
  primary: 'border-keel-blue bg-keel-blue text-on-blue hover:border-keel-blue-hover hover:bg-keel-blue-hover disabled:bg-keel-blue',
  secondary: 'border-line bg-surface text-ink hover:border-tick-border hover:bg-page disabled:border-line disabled:bg-surface',
};

type Common = { variant?: Variant; /** The trailing arrow. On by default for primary buttons. */ arrow?: boolean };

function Label({ children, arrow }: { children: React.ReactNode; arrow: boolean }) {
  return (
    <>
      {children}
      {arrow && <ArrowIcon size={14} />}
    </>
  );
}

/**
 * Primary: Keel Blue, with a trailing arrow. Secondary: white with a hairline border.
 * While `busy`, the button is disabled and shows `busyLabel`, so a second press does nothing.
 */
export function Button({
  variant = 'primary',
  arrow = variant === 'primary',
  busy,
  busyLabel,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & Common & { busy?: boolean; busyLabel?: React.ReactNode }) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={cx(base, variants[variant], className)}
      {...rest}
    >
      <Label arrow={arrow && !busy}>{busy && busyLabel ? busyLabel : children}</Label>
    </button>
  );
}

/** A link that looks like a button. */
export function ButtonLink({
  href,
  variant = 'primary',
  arrow = variant === 'primary',
  className,
  children,
}: Common & { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={cx(base, variants[variant], className)}>
      <Label arrow={arrow}>{children}</Label>
    </Link>
  );
}

/** A plain text link in Keel Blue, for "Edit", "Change" and the like. */
export function TextButton({ className, type = 'button', ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cx('cursor-pointer rounded text-[15px] font-medium text-keel-blue hover:underline', className)}
      {...rest}
    />
  );
}
