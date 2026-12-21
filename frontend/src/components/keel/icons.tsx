/** Small line icons from the reference designs. All decorative: they never carry meaning alone. */

type IconProps = { className?: string; size?: number };

const svg = (size: number, viewBox: string, className?: string) => ({
  width: size,
  height: size,
  viewBox,
  className,
  'aria-hidden': true as const,
  focusable: false as const,
});

export function TickIcon({ className, size = 16, strokeWidth = 2 }: IconProps & { strokeWidth?: number }) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowIcon({ className, size = 16 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LockIcon({ className, size = 14 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function SunIcon({ className, size = 18 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <circle cx="8" cy="8" r="2.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 1.25v1.5M8 13.25v1.5M1.25 8h1.5M13.25 8h1.5M3.23 3.23l1.06 1.06M11.71 11.71l1.06 1.06M3.23 12.77l1.06-1.06M11.71 4.29l1.06-1.06"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonIcon({ className, size = 18 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <path d="M13.6 9.9A5.75 5.75 0 0 1 6.1 2.4a5.75 5.75 0 1 0 7.5 7.5Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function DocIcon({ className, size = 18 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 20 20', className)}>
      <path d="M5 2.5h7l3.5 3.5v11.5h-10.5z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 2.5V6h3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function PhoneIcon({ className, size = 18 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 20 20', className)}>
      <path
        d="M4 3h4l1.5 4-2 1.5a10 10 0 0 0 4 4l1.5-2 4 1.5v4c0 .6-.4 1-1 1A15 15 0 0 1 3 4c0-.6.4-1 1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** "i" in a circle: notes such as "Why we ask". */
export function InfoIcon({ className, size = 16 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <circle cx="8" cy="8" r="6.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 7v4M8 4.8v.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** A triangle with "!": warnings only, such as an out-of-date price. Orange is kept for these. */
export function WarningIcon({ className, size = 18 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <path d="M8 1.9 15 14H1L8 1.9Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 6.4v3.4M8 11.8v.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** "!" in a circle: field errors. */
export function AlertIcon({ className, size = 14 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 4.5v4.5M8 11.2v.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function ClockIcon({ className, size = 12 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 5v3.5l2 1.5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** A green tick in a pale green disc: "covered", "done". */
export function CoveredIcon({ className, size = 22 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 20 20', className)}>
      <circle cx="10" cy="10" r="10" fill="var(--steady-tint)" />
      <path d="M6 10.5l2.6 2.5L14 7.5" stroke="var(--steady)" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* Section heading icons, from the "Tell us about your business" design. */

export function ShopIcon({ className, size = 16 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <path d="M2.5 6.5L8 2.5l5.5 4V13.5h-11z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6.5 13.5v-4h3v4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function PersonIcon({ className, size = 16 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <circle cx="8" cy="5.5" r="2.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M2.75 13.5c.6-2.6 2.7-4 5.25-4s4.65 1.4 5.25 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function TrendIcon({ className, size = 16 }: IconProps) {
  return (
    <svg {...svg(size, '0 0 16 16', className)}>
      <path d="M2.5 12.5l3.5-4 3 2.5 4.5-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
