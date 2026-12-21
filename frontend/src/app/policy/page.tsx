'use client';

import { useState } from 'react';
import { Card, HelpCard, PageHeading, StepLayout } from '@/components/keel';
import { TickIcon } from '@/components/keel/icons';
import { Documents, MakeAChange, RecentActivity, YourCover } from '@/components/policy/DashboardCards';
import { PolicyDocument } from '@/components/PolicyDocument';
import { PolicyActionDialog, type PolicyAction } from '@/components/policy/PolicyActionDialog';
import { PolicyCard } from '@/components/policy/PolicyCard';
import { firstName, greetingFor, policyActivity } from '@/components/policy/activity';
import { TODAY } from '@/data/fixtures';
import { calendarToday } from '@/components/policy/policy-dates';
import { formatShortDate } from '@/lib/format';
import { useStep } from '@/journey/useStep';

export default function PolicyPage() {
  const { state, reachable } = useStep('policy');
  const [action, setAction] = useState<PolicyAction | null>(null);
  // The greeting and the policy year follow the customer's own clock, so "Day 15 of 365" is counted
  // to the real date. It never reads earlier than the demo's fixed today, when the story buys cover.
  const [greeting] = useState(() => greetingFor(new Date().getHours()));
  const [today] = useState(() => calendarToday(TODAY));
  if (!reachable || !state.policy) return null;

  const { policy, answers, payment } = state;
  const address = [answers.addressLine1, answers.town, answers.postcode.toUpperCase()]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(', ');
  const name = firstName(answers.contactName);
  const business = answers.businessName.trim() || 'your business';
  const place = [answers.businessName.trim(), answers.town.trim()].filter(Boolean).join(', ') || 'Your business';
  const started = policy.coverStart.slice(0, 10) <= today;

  return (
    <>
      <StepLayout
        className="print:hidden"
        aside={
          <>
            <Documents open={setAction} />
            <RecentActivity events={policyActivity(state, today)} />
            <HelpCard />
          </>
        }
      >
        <Card className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-6 sm:px-8 sm:py-7">
          <div className="flex min-w-0 flex-col gap-1.5">
            <PageHeading>{name ? `${greeting}, ${name}` : greeting}</PageHeading>
            <p className="m-0 text-[15px] text-slate">
              {started
                ? `Everything at ${business} is covered.`
                : `Your cover for ${business} starts on ${formatShortDate(policy.coverStart)}.`}
            </p>
          </div>
          <p className="m-0 inline-flex items-center gap-2 rounded-full bg-steady-soft px-3 py-1.5 text-[13px] font-medium text-steady">
            <TickIcon size={14} className="flex-none" />
            Nothing needs your attention
          </p>
        </Card>

        <PolicyCard policy={policy} business={place} today={today} />
        <YourCover open={setAction} />
        <MakeAChange open={setAction} employees={answers.employees.trim()} address={address} />
      </StepLayout>
      <PolicyActionDialog
        action={action}
        context={{ reference: policy.reference, email: answers.email, issuedOn: formatShortDate(policy.issuedAt) }}
        onClose={() => setAction(null)}
        // Let the dialog close before the print preview takes a picture of the page.
        onPrint={() => requestAnimationFrame(() => window.print())}
      />
      {payment && <PolicyDocument answers={answers} policy={policy} payment={payment} />}
    </>
  );
}
