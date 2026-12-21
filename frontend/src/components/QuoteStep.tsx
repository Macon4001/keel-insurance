'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { isSectionComplete, validateSection, type FieldErrors } from '@/journey/schemas';
import { STEP_PATHS } from '@/journey/selectors';
import type { AnswersDraft, SectionId, StepId } from '@/journey/types';
import { useStep } from '@/journey/useStep';
import { Button, ButtonLink, Card, ErrorSummary, StepIntro } from './keel';

const NEXT: Record<SectionId, StepId> = {
  activity: 'business',
  business: 'cover',
  cover: 'details',
  details: 'summary',
};
const PREV: Partial<Record<SectionId, StepId>> = { business: 'activity', cover: 'business', details: 'cover' };

/**
 * Shared behaviour for questionnaire steps: answers save as they're typed (so leaving and coming back
 * keeps them), errors appear after the first Continue, and the summary's Edit links return there.
 */
export function useQuestionStep(section: SectionId) {
  const step = useStep(section);
  const router = useRouter();
  const fromSummary = useSearchParams().get('from') === 'summary';
  const [attempt, setAttempt] = useState(0);

  const liveErrors = attempt > 0 ? validateSection(section, step.state.answers) : {};

  const set = <K extends keyof AnswersDraft>(field: K, value: AnswersDraft[K]) =>
    step.ops.saveAnswers({ [field]: value } as Partial<AnswersDraft>);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateSection(section, step.state.answers);
    setAttempt((a) => a + 1);
    // No errors but not complete means a referral (an employee count with no instant price):
    // the step explains that in place, so stay here.
    if (Object.keys(errors).length === 0 && isSectionComplete(section, step.state.answers))
      router.push(STEP_PATHS[fromSummary ? 'summary' : NEXT[section]]);
  };

  const backHref = fromSummary ? STEP_PATHS.summary : PREV[section] ? STEP_PATHS[PREV[section]!] : undefined;

  // The summary lists what is still wrong now, so it shrinks as each field is fixed.
  return { ...step, errors: liveErrors, attempt, set, submit, fromSummary, backHref };
}

/** The Continue and Back buttons at the foot of a step, with an optional line under them. */
export function StepActions({
  continueLabel,
  backHref,
  caption,
  continueDisabled,
  ruled = true,
}: {
  continueLabel: string;
  backHref?: string;
  caption?: React.ReactNode;
  /** Points at the reason the customer can't go on yet. */
  continueDisabled?: { describedBy: string };
  /** A rule above, when the actions close a form card. */
  ruled?: boolean;
}) {
  return (
    <div className={ruled ? 'flex flex-col gap-2.5 border-t border-line pt-6' : 'flex flex-col gap-3 pt-2'}>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!!continueDisabled} aria-describedby={continueDisabled?.describedBy}>
          {continueLabel}
        </Button>
        {backHref && (
          <ButtonLink href={backHref} variant="secondary">
            Back
          </ButtonLink>
        )}
      </div>
      {caption && <p className="m-0 text-[13px] text-slate">{caption}</p>}
    </div>
  );
}

/**
 * A question step as one white card: the step intro, the error summary after a failed Continue,
 * the questions, then Continue and Back.
 */
export function QuestionCard({
  kicker,
  title,
  intro,
  children,
  onSubmit,
  attempt,
  errors,
  errorLabels,
  continueLabel,
  backHref,
  fromSummary,
  caption,
  continueDisabled,
}: {
  kicker: React.ReactNode;
  title: React.ReactNode;
  intro?: React.ReactNode;
  children: React.ReactNode;
  onSubmit: (e: React.FormEvent) => void;
  attempt: number;
  errors: FieldErrors;
  errorLabels?: Record<string, string>;
  continueLabel: string;
  backHref?: string;
  fromSummary?: boolean;
  caption?: React.ReactNode;
  continueDisabled?: { describedBy: string };
}) {
  return (
    <Card as="form" noValidate onSubmit={onSubmit} className="flex flex-col gap-6 p-5 sm:p-8">
      <StepIntro kicker={kicker} title={title}>
        {intro}
      </StepIntro>
      <ErrorSummary key={attempt} errors={errors} labels={errorLabels} />
      {children}
      <StepActions
        continueLabel={fromSummary ? 'Save and return' : continueLabel}
        backHref={backHref}
        caption={fromSummary ? 'Takes you back to your answers.' : caption}
        continueDisabled={continueDisabled}
      />
    </Card>
  );
}
