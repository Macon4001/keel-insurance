'use client';

import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PREMISES_OPTIONS, TODAY } from '@/data/fixtures';
import { addDays, formatDate } from '@/lib/format';
import { employeesNeedReferral, validateSection, type FieldErrors } from '@/journey/schemas';
import { answerSummary } from '@/journey/selectors';
import type { AnswersDraft } from '@/journey/types';
import { ReferralNotice } from './ReferralNotice';
import { Button, DetailList, ErrorSummary, Field, Note, OptionGroup, TextButton } from './keel';
import { cx } from './keel/cx';

export type EditAnswersHandle = { open: () => void };

/** The answers a customer can correct from their quote. Cover and claims are fixed for the quote. */
export const EDITABLE_ANSWERS = [
  'employees',
  'businessName',
  'activity',
  'addressLine1',
  'town',
  'postcode',
  'contactName',
  'email',
  'tradingSince',
  'turnover',
  'premises',
  'startDate',
] as const satisfies readonly (keyof AnswersDraft)[];

type EditableKey = (typeof EDITABLE_ANSWERS)[number];

const LABELS: Record<EditableKey, string> = {
  employees: 'Employees',
  businessName: 'Business name',
  activity: 'What your business does',
  addressLine1: 'Building and street',
  town: 'Town or city',
  postcode: 'Postcode',
  contactName: 'Contact name',
  email: 'Email',
  tradingSince: 'Trading since',
  turnover: 'Annual turnover',
  premises: 'Premises',
  startDate: 'Cover start',
};

/** Field ids are prefixed so they never clash with a form on the page underneath. */
const fieldName = (key: EditableKey) => `edit-${key}`;

const PREMISES = PREMISES_OPTIONS.map((o) => ({ value: o.value, label: o.label, sub: o.hint }));

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="m-0 mt-8 min-w-0 border-0 border-t border-line p-0 pt-6">
      <legend className="float-left m-0 w-full p-0 text-base font-semibold">{title}</legend>
      <div className="clear-both flex flex-col gap-5 pt-5">{children}</div>
    </fieldset>
  );
}

function validate(draft: AnswersDraft): Partial<Record<EditableKey, string>> {
  const all: FieldErrors = {
    ...validateSection('activity', draft),
    ...validateSection('business', draft),
    ...validateSection('details', draft),
  };
  const errors: Partial<Record<EditableKey, string>> = {};
  for (const key of EDITABLE_ANSWERS) if (all[key]) errors[key] = all[key];
  return errors;
}

/**
 * The saved answers, opened in context from the quote. Every answer about the business can be
 * corrected here; only the employee count changes the price. Cancel changes nothing: the draft
 * lives only in this component until it is saved.
 */
export const EditAnswersDialog = forwardRef<
  EditAnswersHandle,
  { answers: AnswersDraft; onSave: (next: AnswersDraft) => void }
>(function EditAnswersDialog({ answers, onSave }, ref) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const employeesRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(answers);
  const [attempted, setAttempted] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useImperativeHandle(ref, () => ({
    open: () => {
      // Render the saved answers first, then open and select the employee count, all at once. Waiting
      // a frame to select it would pull focus away from a field the customer had already moved to.
      flushSync(() => {
        setDraft(answers);
        setAttempted(false);
      });
      dialogRef.current?.showModal();
      employeesRef.current?.select();
    },
  }));

  const close = () => dialogRef.current?.close();
  const errors = attempted ? validate(draft) : {};
  const employeesChanged = draft.employees.trim() !== answers.employees.trim();
  // A valid count we can't price instantly: explained in place, and nothing can be saved with it.
  const referral = employeesNeedReferral(draft.employees);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(draft);
    setAttempted(true);
    setAttempt((n) => n + 1);
    if (Object.keys(found).length || referral) return;
    close();
    onSave(draft);
  };

  const field = (key: EditableKey) => ({
    name: fieldName(key),
    value: draft[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setDraft((d) => ({ ...d, [key]: e.target.value })),
    error: errors[key],
  });

  // The error summary links to each field by id, so key its errors by the prefixed name.
  const summaryErrors = Object.fromEntries(Object.entries(errors).map(([k, v]) => [fieldName(k as EditableKey), v]));
  const summaryLabels = Object.fromEntries(EDITABLE_ANSWERS.map((k) => [fieldName(k), LABELS[k]]));

  const fixed = answerSummary(answers)
    .flatMap((s) => s.rows)
    .filter((r) => r.label === 'Cover' || r.label === 'Equipment cover amount' || r.label.startsWith('Claims'));

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="edit-answers-title"
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-xl overflow-y-auto border-0 border-l border-line bg-surface p-0 text-ink shadow-navy backdrop:bg-navy/60 sm:max-w-2xl"
    >
      <form onSubmit={submit} noValidate className="px-6 pt-7 sm:px-10 sm:pt-10">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-[13px] font-medium text-slate">Correct your answers</span>
          <TextButton onClick={close} className="!text-sm">
            Close<span className="sr-only"> without changing anything</span>
          </TextButton>
        </div>
        <h2 id="edit-answers-title" className="m-0 mt-4 text-2xl font-semibold tracking-[-0.02em]">
          Your answers
        </h2>
        <p className="m-0 mt-2 text-[15px] leading-normal text-slate">
          Correct anything below. Only your number of employees changes your price. Everything else is saved as it is.
        </p>

        <div className={cx(Object.keys(summaryErrors).length > 0 && 'mt-6')}>
          <ErrorSummary key={attempt} errors={summaryErrors} labels={summaryLabels} />
        </div>

        <Field
          ref={employeesRef}
          label="How many employees do you have?"
          hint="Count everyone on the payroll, including part-time staff."
          inputMode="numeric"
          autoComplete="off"
          figures
          {...field('employees')}
          className="mt-6 sm:max-w-[16rem]"
        />
        {referral && (
          <ReferralNotice id="edit-employees-referral" employees={Number(draft.employees.trim())} className="mt-3" />
        )}
        <Note title="Why we ask." className="mt-3">
          Your team size affects your price. Your cover doesn&rsquo;t change.
        </Note>

        <Section title="Your business">
          <Field label="Business name" autoComplete="organization" {...field('businessName')} />
          <Field label="What does your business do?" autoComplete="off" {...field('activity')} />
          <Field label="Building and street" autoComplete="address-line1" {...field('addressLine1')} />
          <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-[1fr_10rem]">
            <Field label="Town or city" autoComplete="address-level2" {...field('town')} />
            <Field label="Postcode" autoComplete="postal-code" figures {...field('postcode')} />
          </div>
          <div className="grid items-start gap-x-4 gap-y-5 sm:grid-cols-[10rem_1fr]">
            <Field label="Trading since" inputMode="numeric" autoComplete="off" maxLength={4} figures {...field('tradingSince')} />
            <Field label="Annual turnover" prefix="£" inputMode="decimal" autoComplete="off" figures {...field('turnover')} />
          </div>
        </Section>

        <Section title="Main contact">
          <Field label="Full name" autoComplete="name" {...field('contactName')} />
          <Field label="Email" type="email" autoComplete="email" {...field('email')} />
        </Section>

        <Section title="Premises and start date">
          <div>
            <OptionGroup
              size="md"
              name={fieldName('premises')}
              legend="Where do you work?"
              options={PREMISES}
              value={draft.premises}
              onChange={(v) => setDraft((d) => ({ ...d, premises: v }))}
              error={errors.premises}
            />
          </div>
          <Field
            label="When should cover start?"
            hint={`Today, ${formatDate(TODAY)}, or any day in the next 90 days.`}
            type="date"
            min={TODAY}
            max={addDays(TODAY, 90)}
            figures
            {...field('startDate')}
            className="sm:max-w-[16rem]"
          />
        </Section>

        <Section title="Fixed for this quote">
          <p className="m-0 text-sm leading-normal text-slate">
            Your cover and claims history shape the whole quote. To change these, start a new quote.
          </p>
          <DetailList rows={fixed} />
        </Section>

        {/* Pinned to the bottom of the drawer, so saving never needs a scroll to the end. */}
        <div className="sticky bottom-0 -mx-6 mt-10 flex flex-col gap-3 border-t border-line bg-surface px-6 py-4 sm:-mx-10 sm:flex-row sm:px-10">
          <Button type="submit" disabled={referral} aria-describedby={referral ? 'edit-employees-referral' : undefined}>
            {employeesChanged ? 'Update my price' : 'Save my changes'}
          </Button>
          <Button type="button" variant="secondary" onClick={close}>
            Cancel
          </Button>
        </div>
      </form>
    </dialog>
  );
});
