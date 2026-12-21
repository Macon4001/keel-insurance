import { cx } from './cx';
import { ClockIcon, TickIcon } from './icons';

export type BadgeVariant = 'recommended' | 'not-covered' | 'save' | 'stale' | 'active';

const variants: Record<BadgeVariant, string> = {
  recommended: 'h-6 px-2.5 text-xs font-semibold bg-harbour text-keel-blue',
  'not-covered': 'h-6 px-2.5 text-xs font-semibold bg-alert-tint text-alert',
  save: 'h-6 px-2.5 text-xs font-semibold bg-steady-soft text-steady',
  stale: 'h-6 px-2.5 text-xs font-semibold bg-amber-soft text-amber',
  /** On navy: "Ready to buy", "Active". */
  active: 'h-[30px] px-3 text-[13px] font-medium border border-white/20 bg-white/12 text-white',
};

const icons: Partial<Record<BadgeVariant, React.ReactNode>> = {
  stale: <ClockIcon />,
  active: <TickIcon size={12} />,
};

/** A small pill. Every badge says what it means in words; the colour only backs it up. `icon` replaces the variant's own. */
export function Badge({
  variant,
  icon,
  children,
  className,
}: {
  variant: BadgeVariant;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cx('inline-flex flex-none items-center gap-1.5 rounded-full whitespace-nowrap', variants[variant], className)}>
      {icon ?? icons[variant]}
      {children}
    </span>
  );
}
