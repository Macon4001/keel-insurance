import type { PriceBreakdown as Breakdown } from '@/data/fixtures';
import { formatMoney } from '@/lib/format';

const SEGMENTS = [
  { key: 'publicLiabilityPence', label: 'Public liability', colour: 'var(--keel-blue)' },
  { key: 'equipmentPence', label: 'Business equipment', colour: 'var(--equipment)' },
  { key: 'iptPence', label: 'Insurance premium tax', colour: 'var(--field)' },
] as const;

/**
 * Where the money goes: a 14px stacked bar, one segment per part of the price, with a legend of
 * the exact amounts underneath. Pass the breakdown from `priceBreakdownFor` in the fixtures.
 */
export function PriceBreakdown({ breakdown }: { breakdown: Breakdown }) {
  const parts = SEGMENTS.map((s) => ({ ...s, pence: breakdown[s.key] }));
  return (
    <div className="flex flex-col gap-5">
      <div
        role="img"
        aria-label={parts.map((p) => `${p.label} ${formatMoney(p.pence)}`).join(', ')}
        className="flex h-3.5 gap-[3px] overflow-hidden rounded-full"
      >
        {parts.map((p) => (
          <div key={p.key} style={{ flex: p.pence, background: p.colour }} />
        ))}
      </div>
      <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {parts.map((p) => (
          <div key={p.key} className="flex flex-col gap-0.5">
            <dt className="flex items-start gap-2.5 text-sm text-slate">
              <span aria-hidden="true" className="mt-[5px] h-2.5 w-2.5 flex-none rounded-[3px]" style={{ background: p.colour }} />
              {p.label}
            </dt>
            <dd className="m-0 pl-5 text-base font-medium tabular-nums">{formatMoney(p.pence)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
