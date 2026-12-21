'use client';

import { useEffect } from 'react';
import { Button, ButtonLink, Card, DetailList, Note, StepIntro, StepLayout } from '@/components/keel';
import { QuoteAside } from '@/components/QuoteAside';
import { COVER } from '@/data/fixtures';
import { formatLimit } from '@/lib/format';
import { STEP_PATHS, tradeLabel } from '@/journey/selectors';
import { useStep } from '@/journey/useStep';

export default function GeneratingPage() {
  const { state, ops, reachable } = useStep('generating');
  const status = state.quote?.status;

  // Resume after a reload: the quote id is saved, so this repeats the same request and can't create a duplicate.
  useEffect(() => {
    if (reachable && status === 'generating') void ops.requestQuote();
  }, [reachable, status, ops]);

  if (!reachable || !state.quote) return null;
  const a = state.answers;
  const failed = status === 'failed';

  return (
    <StepLayout aside={<QuoteAside answers={a} step={4} />}>
      <Card className="flex flex-col gap-8 p-6 sm:p-10">
        {!failed ? (
          <>
            <StepIntro kicker="Your quote" title="Working out your price">
              This usually takes a couple of seconds. Your answers are saved, so you can leave and come back.
            </StepIntro>
            <div className="flex flex-col gap-2">
              <div className="h-1.5 overflow-hidden rounded-full bg-harbour" aria-hidden="true">
                <div className="press-line h-full w-2/5 rounded-full bg-keel-blue" />
              </div>
              <p role="status" aria-live="polite" className="m-0 text-[13px] text-slate">
                Pricing your cover…
              </p>
            </div>
          </>
        ) : (
          <>
            <StepIntro kicker="Your quote" title="We couldn't work out your price" />
            <Note
              tone="alert"
              role="alert"
              title={state.quote.error}
              action={
                <div className="flex flex-wrap gap-3">
                  {state.quote.unpriceable ? (
                    <ButtonLink href={`${STEP_PATHS.details}?from=summary`}>Change your answers</ButtonLink>
                  ) : (
                    <Button onClick={() => void ops.requestQuote()}>Try again</Button>
                  )}
                  <ButtonLink href={STEP_PATHS.summary} variant="secondary">
                    Back to your answers
                  </ButtonLink>
                </div>
              }
            >
              {state.quote.unpriceable
                ? 'Change your answer and we’ll try again.'
                : 'Nothing you entered has been lost. Trying again uses the same quote, so you won’t end up with two.'}
            </Note>
          </>
        )}

        <section aria-labelledby="pricing-title" className="flex flex-col gap-4 border-t border-line pt-8">
          <h2 id="pricing-title" className="m-0 text-base font-semibold">
            What we&rsquo;re pricing
          </h2>
          <DetailList
            rows={[
              { label: 'Business', value: `${a.businessName.trim()}, ${tradeLabel(a.activity).toLowerCase()}` },
              { label: 'Employees', value: a.employees.trim() },
              { label: 'Public liability', value: `Up to ${formatLimit(COVER.publicLiabilityLimitPence)}` },
              { label: 'Business equipment', value: `Up to ${formatLimit(COVER.equipmentCoverPence)}` },
            ]}
          />
        </section>
      </Card>
    </StepLayout>
  );
}
