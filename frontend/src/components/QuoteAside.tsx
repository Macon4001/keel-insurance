'use client';

import { COVER } from '@/data/fixtures';
import { formatLimit } from '@/lib/format';
import { validateSection } from '@/journey/schemas';
import { tradeLabel } from '@/journey/selectors';
import type { AnswersDraft } from '@/journey/types';
import { DetailList, HelpCard, NavyCard, TrustCard } from './keel';

/** The price before there is one: "£ ··". */
function NoPriceYet({ label }: { label: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-[40px] leading-none font-semibold tracking-[-0.04em]">
        £<span className="ml-1 tracking-[0.1em] text-white/80">··</span>
        <span className="sr-only">{label}</span>
      </span>
      <span aria-hidden="true" className="text-sm text-navy-soft">
        a month
      </span>
    </div>
  );
}

const NEXT_STEP = <span className="text-navy-text">Next step</span>;

/**
 * The navy "Your quote so far" card beside the question steps. It fills in as answers arrive,
 * but only with answers that are valid: a half-typed or rejected value never appears here. There
 * is no price until the quote is worked out, so the price reads "£ ··".
 */
export function QuoteSoFar({ answers, step }: { answers: AnswersDraft; step: 0 | 1 | 2 | 3 | 4 }) {
  const ok = (section: Parameters<typeof validateSection>[0], field: string) => !(field in validateSection(section, answers));
  const trade = ok('activity', 'activity') ? tradeLabel(answers.activity) : undefined;
  const business = ok('business', 'businessName') ? answers.businessName.trim() : undefined;
  const employees = ok('details', 'employees') ? answers.employees.trim() : undefined;

  if (step === 2) {
    // On the cover step, show what's included, with the price still to come.
    return (
      <NavyCard as="section" padding="md" aria-labelledby="so-far-title" className="flex flex-col gap-4">
        <span id="so-far-title" className="text-[13px] font-medium text-navy-label">
          Your price so far
        </span>
        <NoPriceYet label="Your price comes after step 4." />
        <DetailList
          tone="navy"
          rows={[
            { label: `Public liability · ${formatLimit(COVER.publicLiabilityLimitPence)}`, value: answers.coverPublicLiability ? 'After step 4' : 'Not chosen' },
            { label: 'Business equipment', value: answers.coverEquipment ? 'After step 4' : 'Not chosen' },
            { label: 'Stock spoilage', value: 'Not covered' },
            { label: 'Insurance premium tax', value: 'Included' },
          ]}
        />
        <p className="m-0 text-[13px] leading-normal text-navy-text">
          We work out your price once we know about your team. Nothing is added later.
        </p>
      </NavyCard>
    );
  }

  const rows = [
    { label: 'Trade', value: trade ?? NEXT_STEP },
    { label: 'Business', value: business ?? NEXT_STEP },
    { label: 'Cover', value: step > 2 ? 'Liability and equipment' : NEXT_STEP },
  ];
  if (step >= 3) rows.push({ label: 'Employees', value: employees ?? NEXT_STEP });

  const footnote =
    step < 2
      ? "Your price appears once you've chosen your cover. No surprises at the end."
      : step === 3
        ? "Your price appears once you've told us about your team. No surprises at the end."
        : 'Your price comes next, worked out from these answers. No surprises at the end.';

  return (
    <NavyCard as="section" padding="md" aria-labelledby="so-far-title" className="flex flex-col gap-4">
      <span id="so-far-title" className="text-[13px] font-medium text-navy-label">
        Your quote so far
      </span>
      <NoPriceYet label="Your price appears later." />
      <DetailList tone="navy" rows={rows} />
      <p className="m-0 text-[13px] leading-normal text-navy-text">{footnote}</p>
    </NavyCard>
  );
}

/** The whole aside for a question step: quote so far, why Keel, and help. */
export function QuoteAside({ answers, step }: { answers: AnswersDraft; step: 0 | 1 | 2 | 3 | 4 }) {
  return (
    <>
      <QuoteSoFar answers={answers} step={step} />
      <TrustCard />
      <HelpCard />
    </>
  );
}
