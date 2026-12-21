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
 * as "Keel Insurance", with "For small businesses" underneath. Steps down a size on a phone so the top
 * bar stays on one row.
 */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-ink sm:gap-3">
      <KeelMark size={36} className="h-8 w-8 flex-none drop-shadow-[0_1px_2px_rgba(29,78,216,0.25)] sm:h-9 sm:w-9" />
      <span className="flex flex-col gap-1">
        <span className="flex items-center gap-2.5 sm:gap-3">
          <span className="text-[21px] leading-none font-semibold tracking-[-0.03em] sm:text-2xl">Keel</span>
          <span aria-hidden="true" className="h-[18px] w-px bg-field sm:h-5" />
          <span className="relative top-[1.5px] -ml-[1.5px] -mr-[0.2em] font-serif text-[13px] leading-none tracking-[0.18em] text-wordmark uppercase sm:top-[2px] sm:-ml-[2px] sm:text-[15px] sm:tracking-[0.2em]">
            Insurance
          </span>
        </span>
        {/* "Insurance" is nudged down so its capitals centre on Keel's lowercase letters, not on Keel's
            full height: between floating and sitting on the baseline, and closer to the line below. It
            also sits a little closer to the hairline, because its light serif capitals read as further
            away than Keel's bold "l". */}
        {/* Says who it's for, so the boat mark doesn't read as marine insurance. */}
        <span className="text-[11px] leading-none font-medium text-slate sm:text-xs">For small businesses</span>
      </span>
    </span>
  );
}
