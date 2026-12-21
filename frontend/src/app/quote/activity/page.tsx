'use client';

import { Field, StepLayout } from '@/components/keel';
import { QuoteAside } from '@/components/QuoteAside';
import { QuestionCard, useQuestionStep } from '@/components/QuoteStep';

export default function ActivityPage() {
  const q = useQuestionStep('activity');
  if (!q.reachable) return null;
  const a = q.state.answers;

  return (
    <StepLayout aside={<QuoteAside answers={a} step={0} />}>
      <QuestionCard
        kicker="Step 1 of 5 · about 3 minutes"
        title="Let's start with your trade"
        intro="Tell us what you do in a few words. We'll suggest the cover that suits it, and show you where every pound of your price goes before you buy."
        onSubmit={q.submit}
        attempt={q.attempt}
        errors={q.errors}
        errorLabels={{ activity: 'Your trade' }}
        continueLabel="Continue to your business"
        fromSummary={q.fromSummary}
        caption="No card needed for a price. We never sell your details."
      >
        <Field
          name="activity"
          label="What does your business do?"
          hint={
            <>
              For example: <em>café serving coffee and sandwiches</em>.
            </>
          }
          autoComplete="off"
          value={a.activity}
          onChange={(e) => q.set('activity', e.target.value)}
          error={q.errors.activity}
        />
      </QuestionCard>
    </StepLayout>
  );
}
