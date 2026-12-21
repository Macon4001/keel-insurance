import Link from 'next/link';
import { LockIcon } from './icons';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

/**
 * The white bar at the top of every page: the logo on the left, and a slot on the right for
 * <ProgressSaved />, <SecureCheckout />, <HelpMenu /> or the account nav, then the theme switch.
 */
export function TopBar({ children }: { children?: React.ReactNode }) {
  return (
    <header className="relative border-b border-line bg-surface/85">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 sm:gap-x-4 py-3.5 sm:px-6 sm:py-4">
        <Link href="/" aria-label="Keel Insurance home" className="-m-1 rounded-lg p-1 no-underline">
          <Logo />
        </Link>
        <div className="flex items-center gap-2 text-sm text-slate sm:gap-5">
          {children}
          {children && <TopBarDivider />}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function ProgressSaved() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <LockIcon />
      <span className="max-sm:sr-only">Progress saved</span>
    </span>
  );
}

export function SecureCheckout() {
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-steady">
      <LockIcon />
      <span className="max-sm:sr-only">Secure checkout</span>
    </span>
  );
}

/** A thin upright rule between items in the top bar. Left out on a phone, where the row is full. */
export function TopBarDivider() {
  return <span aria-hidden="true" className="h-5 w-px bg-line max-sm:hidden" />;
}
