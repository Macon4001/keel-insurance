import { Badge, Boat, NavyCard } from '@/components/keel';
import { formatMoney, formatShortDate } from '@/lib/format';
import type { Policy } from '@/journey/types';
import { coverProgress, nextPaymentDate, renewalDate } from './policy-dates';

/**
 * The navy policy card: reference, business, what they pay, the next payment and renewal, and the
 * policy year as a white waterline with the boat at today.
 */
export function PolicyCard({ policy, business, today }: { policy: Policy; business: string; today: string }) {
  const progress = coverProgress(policy.coverStart, policy.coverEnd, today);
  const figures = [
    { label: 'You pay', value: `${formatMoney(policy.monthlyPence)} a month` },
    { label: 'Next payment', value: formatShortDate(nextPaymentDate(policy.coverStart, today)) },
    { label: 'Renews', value: formatShortDate(renewalDate(policy.coverEnd)) },
  ];

  return (
    <NavyCard aria-labelledby="policy-card-title" className="flex flex-col gap-[22px] sm:pt-8!">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] text-navy-label tabular-nums">Policy {policy.reference}</span>
          <h2 id="policy-card-title" className="m-0 text-2xl font-semibold tracking-[-0.02em]">
            {business}
          </h2>
        </div>
        <Badge variant="active">Active</Badge>
      </div>

      <dl className="m-0 grid grid-cols-1 gap-4 min-[480px]:grid-cols-3">
        {figures.map((f) => (
          <div key={f.label} className="flex flex-col gap-1">
            <dt className="text-[13px] text-navy-label">{f.label}</dt>
            <dd className="m-0 text-[22px] font-semibold tracking-[-0.02em] tabular-nums">{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2">
        <div className="relative h-[30px]" aria-hidden="true">
          <div className="absolute inset-x-0 top-[21px] h-0.5 bg-navy-label/35" />
          <div className="absolute left-0 top-[21px] h-0.5 bg-navy-label" style={{ width: `${progress.percent}%` }} />
          <div className="absolute top-0 -ml-[15px]" style={{ left: `${progress.percent}%` }}>
            <Boat className="h-[27px] w-[30px] text-white" />
          </div>
        </div>
        <p className="m-0 flex justify-between gap-3 text-[13px] text-navy-text tabular-nums">
          <span>
            Day {progress.day} of {progress.totalDays}
          </span>
          <span>
            {progress.daysLeft} {progress.daysLeft === 1 ? 'day' : 'days'} of cover left
          </span>
        </p>
      </div>
    </NavyCard>
  );
}
