'use client';

import { Field, FormSection, Note, OptionGroup, StepLayout } from '@/components/keel';
import { PersonIcon, ShopIcon, TrendIcon } from '@/components/keel/icons';
import { QuoteAside } from '@/components/QuoteAside';
import { QuestionCard, useQuestionStep } from '@/components/QuoteStep';
import { ReferralNotice } from '@/components/ReferralNotice';
import { PREMISES_OPTIONS, TODAY } from '@/data/fixtures';
import { addDays, formatDate } from '@/lib/format';
import { employeesNeedReferral } from '@/journey/schemas';

const LABELS = { premises: 'Premises', employees: 'Employees', previousClaims: 'Claims', startDate: 'Start date' };

const PREMISES = PREMISES_OPTIONS.map((o) => ({ value: o.value, label: o.label, sub: o.hint }));

const CLAIMS = [
  { value: 'none', label: 'No claims', sub: 'Nothing in the last 5 years' },
  { value: 'some', label: 'One or more', sub: 'Any business insurance claim' },
] as const;

export default function DetailsPage() {
  const q = useQuestionStep('details');
  if (!q.reachable) return null;
  const a = q.state.answers;
  const referral = employeesNeedReferral(a.employees);

  return (
    <StepLayout aside={<QuoteAside answers={a} step={3} />}>
      <QuestionCard
        kicker="Step 4 of 5 · about 1 minute"
        title="Your premises and your team"
        intro="The last few questions before your price. Your team size is the one that changes it most."
        onSubmit={q.submit}
        attempt={q.attempt}
        errors={q.errors}
        errorLabels={LABELS}
        continueLabel="Check your answers"
        backHref={q.backHref}
        fromSummary={q.fromSummary}
        continueDisabled={referral ? { describedBy: 'employees-referral' } : undefined}
      >
        <FormSection first legend="Premises" icon={<ShopIcon />}>
          <OptionGroup
            size="md"
            name="premises"
            legend="Where do you work?"
            options={PREMISES}
            value={a.premises}
            onChange={(v) => q.set('premises', v)}
            error={q.errors.premises}
          />
        </FormSection>

        <FormSection legend="Your team" icon={<PersonIcon />}>
          <Field
            name="employees"
            label="How many employees do you have?"
            hint="Count everyone on the payroll, including part-time staff."
            inputMode="numeric"
            autoComplete="off"
            figures
            value={a.employees}
            onChange={(e) => q.set('employees', e.target.value)}
            error={q.errors.employees}
            className="sm:max-w-[16rem]"
          />
          {referral && <ReferralNotice id="employees-referral" employees={Number(a.employees.trim())} />}
          <Note title="Why we ask.">
            More people at work means more chance of an accident, so your team size affects the price of public liability.
          </Note>
        </FormSection>

        <FormSection legend="History and start date" icon={<TrendIcon />}>
          <OptionGroup
            size="md"
            name="previousClaims"
            legend="Any insurance claims in the last 5 years?"
            options={CLAIMS}
            value={a.previousClaims}
            onChange={(v) => q.set('previousClaims', v)}
            error={q.errors.previousClaims}
          />
          <Field
            name="startDate"
            label="When should cover start?"
            hint={`Today, ${formatDate(TODAY)}, or any day in the next 90 days.`}
            type="date"
            min={TODAY}
            max={addDays(TODAY, 90)}
            figures
            value={a.startDate}
            onChange={(e) => q.set('startDate', e.target.value)}
            error={q.errors.startDate}
            className="sm:max-w-[16rem]"
          />
        </FormSection>
      </QuestionCard>
    </StepLayout>
  );
}
