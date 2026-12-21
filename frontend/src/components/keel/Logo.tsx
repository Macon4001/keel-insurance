import { MARK } from './marks';

/** The boat mark (logo A): a white sloop on a flat Keel Blue tile. */
export function KeelMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox={MARK.viewBox} aria-hidden="true" focusable="false" className={className}>
      <rect width="48" height="48" rx={MARK.tile.rx} fill={MARK.tile.fill} />
      <path d={MARK.sails} fill="#fff" />
      <path d={MARK.hull} fill="#fff" />
      <path d={MARK.keel} fill="#fff" />
    </svg>
  );
}

/**
 * The lockup: the mark, "Keel" in Inter, a hairline, then "INSURANCE" in tracked serif capitals in
 * Deep Navy, the established, institutional half of the name. The two words are centred on each other. Reads
 * as "Keel Insurance". Steps down a size on a phone so the top bar stays on one row.
 */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-ink sm:gap-3">
      <KeelMark size={36} className="h-8 w-8 flex-none drop-shadow-[0_1px_2px_rgba(29,78,216,0.25)] sm:h-9 sm:w-9" />
      <span className="flex items-center gap-2.5 sm:gap-3">
        <span className="text-[21px] leading-none font-semibold tracking-[-0.03em] sm:text-2xl">Keel</span>
        <span aria-hidden="true" className="h-[18px] w-px bg-field sm:h-5" />
        <span className="-mr-[0.2em] font-serif text-[13px] leading-none tracking-[0.18em] text-wordmark uppercase sm:text-[15px] sm:tracking-[0.2em]">
          Insurance
        </span>
      </span>
    </span>
  );
}
