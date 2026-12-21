import { Card } from './Card';
import { cx } from './cx';
import { TickIcon } from './icons';

/** The three promises on the price card. */
export const TRUST_TICKS = ['14 days to change your mind', 'Cover explained in plain English', 'A real person on the phone'] as const;

/** The list in the "Why businesses choose Keel" card beside the quote steps. */
export const WHY_KEEL = [
  'Every cover term explained in plain English',
  'Change your cover any time, no admin fee',
  '14 days to change your mind',
] as const;

/** A row of ticks, for the navy price card. */
export function TrustTicks({ items = TRUST_TICKS, className }: { items?: readonly string[]; className?: string }) {
  return (
    <ul className={cx('m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-[13px] text-navy-text', className)}>
      {items.map((t) => (
        <li key={t} className="inline-flex items-center gap-1.5">
          <TickIcon size={14} />
          {t}
        </li>
      ))}
    </ul>
  );
}

/** A white card with a ticked list: "Why businesses choose Keel" by default. */
export function TrustCard({ title = 'Why businesses choose Keel', items = WHY_KEEL }: { title?: string | null; items?: readonly string[] }) {
  return (
    <Card className="flex flex-col gap-3.5 p-6">
      {title && <h2 className="m-0 text-base font-semibold">{title}</h2>}
      <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-2.5 text-sm leading-normal text-note-text">
            <TickIcon className="mt-0.5 flex-none text-keel-blue" />
            {t}
          </li>
        ))}
      </ul>
    </Card>
  );
}
