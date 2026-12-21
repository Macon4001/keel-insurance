'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, ButtonLink, Card, DetailList, StepIntro, StepLayout } from '@/components/keel';
import { QuoteAside } from '@/components/QuoteAside';
import { STEP_PATHS, answerSummary } from '@/journey/selectors';
import { useStep } from '@/journey/useStep';

export default function SummaryPage() {
  const { state, ops, reachable } = useStep('summary');
  const router = useRouter();
  if (!reachable) return null;

  const sections = answerSummary(state.answers);

  const submit = () => {
    void ops.requestQuote();
    router.push(STEP_PATHS.generating);
  };

  return (
    <StepLayout aside={<QuoteAside answers={state.answers} step={4} />}>
      <Card className="flex flex-col gap-8 p-6 sm:p-10">
        <StepIntro kicker="Step 5 of 5 · check your answers" title="Check your answers">
          Your price depends on these being right. Spotted a mistake? Every section has an Edit link, and you won&rsquo;t lose
          anything.
        </StepIntro>

        {sections.map((section, i) => (
          <section
            key={section.id}
            aria-labelledby={`summary-${section.id}`}
            className={i === 0 ? 'flex flex-col gap-4' : 'flex flex-col gap-4 border-t border-line pt-8'}
          >
            <div className="flex items-baseline justify-between gap-4">
              <h2 id={`summary-${section.id}`} className="m-0 text-base font-semibold">
                {section.title}
              </h2>
              <Link href={`${STEP_PATHS[section.id]}?from=summary`} className="text-[15px] font-medium text-keel-blue no-underline hover:underline">
                Edit<span className="sr-only"> {section.title.toLowerCase()}</span>
              </Link>
            </div>
            <DetailList rows={section.rows} />
          </section>
        ))}

        <div className="flex flex-col gap-3 border-t border-line pt-8">
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={submit}>Get my price</Button>
            <ButtonLink href={STEP_PATHS.details} variant="secondary">
              Back
            </ButtonLink>
          </div>
          <p className="m-0 text-[13px] text-slate">Takes a couple of seconds. Nothing is charged until you choose to pay.</p>
        </div>
      </Card>
    </StepLayout>
  );
}
