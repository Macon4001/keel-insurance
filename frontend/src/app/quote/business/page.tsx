'use client';

import { Field, FormSection, Note, StepLayout } from '@/components/keel';
import { PersonIcon, ShopIcon, TrendIcon } from '@/components/keel/icons';
import { QuoteAside } from '@/components/QuoteAside';
import { QuestionCard, useQuestionStep } from '@/components/QuoteStep';

const LABELS = {
  businessName: 'Business name',
  addressLine1: 'Building and street',
  town: 'Town or city',
  postcode: 'Postcode',
  contactName: 'Full name',
  email: 'Email',
  tradingSince: 'Trading since',
  turnover: 'Annual turnover',
};

export default function BusinessPage() {
  const q = useQuestionStep('business');
  if (!q.reachable) return null;
  const a = q.state.answers;
  const activity = a.activity.trim();

  return (
    <StepLayout aside={<QuoteAside answers={a} step={1} />}>
      <QuestionCard
        kicker="Step 2 of 5 · about 2 minutes"
        title="Tell us about your business"
        intro={
          <>
            We use these details on your policy documents. You told us you run a{' '}
            <strong className="font-medium text-ink">{activity.charAt(0).toLowerCase() + activity.slice(1)}</strong>.
          </>
        }
        onSubmit={q.submit}
        attempt={q.attempt}
        errors={q.errors}
        errorLabels={LABELS}
        continueLabel="Continue to cover"
        backHref={q.backHref}
        fromSummary={q.fromSummary}
      >
        <FormSection first legend="Business" icon={<ShopIcon />}>
          <Field
            name="businessName"
            label="Business name"
            autoComplete="organization"
            value={a.businessName}
            onChange={(e) => q.set('businessName', e.target.value)}
            error={q.errors.businessName}
          />
          <Field
            name="addressLine1"
            label="Building and street"
            autoComplete="address-line1"
            value={a.addressLine1}
            onChange={(e) => q.set('addressLine1', e.target.value)}
            error={q.errors.addressLine1}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field
              name="town"
              label="Town or city"
              autoComplete="address-level2"
              value={a.town}
              onChange={(e) => q.set('town', e.target.value)}
              error={q.errors.town}
              className="sm:col-span-2"
            />
            <Field
              name="postcode"
              label="Postcode"
              autoComplete="postal-code"
              figures
              value={a.postcode}
              onChange={(e) => q.set('postcode', e.target.value.toUpperCase())}
              error={q.errors.postcode}
            />
          </div>
        </FormSection>

        <FormSection legend="Main contact" icon={<PersonIcon />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              name="contactName"
              label="Full name"
              autoComplete="name"
              value={a.contactName}
              onChange={(e) => q.set('contactName', e.target.value)}
              error={q.errors.contactName}
            />
            <Field
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={a.email}
              onChange={(e) => q.set('email', e.target.value)}
              error={q.errors.email}
            />
          </div>
        </FormSection>

        <FormSection legend="Trading" icon={<TrendIcon />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              name="tradingSince"
              label="Trading since"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              figures
              value={a.tradingSince}
              onChange={(e) => q.set('tradingSince', e.target.value)}
              error={q.errors.tradingSince}
            />
            <Field
              name="turnover"
              label="Annual turnover"
              prefix="£"
              inputMode="decimal"
              autoComplete="off"
              figures
              value={a.turnover}
              onChange={(e) => q.set('turnover', e.target.value)}
              error={q.errors.turnover}
            />
          </div>
          <Note title="Why we ask.">
            Turnover and years trading help us size your cover correctly, so you&rsquo;re never paying for more than you need.
          </Note>
        </FormSection>
      </QuestionCard>
    </StepLayout>
  );
}
