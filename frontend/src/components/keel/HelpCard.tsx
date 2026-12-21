import { PhoneIcon } from './icons';

/**
 * The "Talk to a real person" card, at the foot of every aside. A plain card with a Keel Blue phone
 * icon: navy fills belong to the price alone, so the price card is the one that stands out.
 */
export function HelpCard() {
  return (
    <section id="help" aria-label="Help" className="flex items-center gap-3.5 rounded-2xl border border-line bg-surface px-6 py-5 text-ink shadow-card">
      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full border border-keel-blue bg-harbour text-keel-blue">
        <PhoneIcon />
      </span>
      <span className="flex flex-col gap-0.5">
        <strong className="text-sm font-semibold">Talk to a real person</strong>
        <span className="text-[13px] text-slate">Weekdays 8am to 6pm, UK based</span>
      </span>
    </section>
  );
}
