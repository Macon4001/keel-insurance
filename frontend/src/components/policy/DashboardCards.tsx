import { Badge, Card, DocTile, TextButton } from '@/components/keel';
import { CoveredIcon } from '@/components/keel/icons';
import { COVER } from '@/data/fixtures';
import { formatMoney } from '@/lib/format';
import type { PolicyAction } from './PolicyActionDialog';
import type { ActivityEvent } from './activity';

type Open = (action: PolicyAction) => void;

const link = 'text-sm';

/** What the policy covers, one row each, with Change (or Add) beside it. */
export function YourCover({ open }: { open: Open }) {
  const rows = [
    {
      name: 'Public liability',
      detail: `Up to ${formatMoney(COVER.publicLiabilityLimitPence)}`,
      covered: true,
    },
    {
      name: 'Business equipment',
      detail: `${formatMoney(COVER.equipmentCoverPence)} · ${formatMoney(COVER.equipmentExcessPence)} excess`,
      covered: true,
    },
    ...COVER.exclusions.map((name) => ({ name, detail: 'Not covered', covered: false })),
  ];

  return (
    <Card aria-labelledby="your-cover-title" className="flex flex-col px-6 py-6 sm:px-8 sm:py-7">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 id="your-cover-title" className="m-0 text-lg font-semibold">
          Your cover
        </h2>
        <TextButton className={link} onClick={() => open({ kind: 'document', name: 'Policy wording' })}>
          View policy wording
        </TextButton>
      </div>
      <ul className="m-0 list-none p-0">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-3.5 border-t border-line py-3.5">
            {r.covered ? (
              <CoveredIcon className="flex-none" />
            ) : (
              <span aria-hidden="true" className="size-[22px] flex-none rounded-full border border-dashed border-tick-border bg-surface-muted" />
            )}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <strong className="text-[15px] font-semibold">{r.name}</strong>
              {r.covered ? (
                <span className="text-[13px] text-slate tabular-nums">{r.detail}</span>
              ) : (
                <Badge variant="not-covered" className="self-start">
                  {r.detail}
                </Badge>
              )}
            </span>
            <TextButton
              className={link}
              aria-label={`${r.covered ? 'Change' : 'Add'} ${r.name.toLowerCase()}`}
              onClick={() =>
                open({
                  kind: 'change',
                  title: `${r.covered ? 'Change' : 'Add'} ${r.name.toLowerCase()}`,
                  now: { label: r.name, value: r.detail },
                })
              }
            >
              {r.covered ? 'Change' : 'Add'}
            </TextButton>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** The four things a customer comes back to do. Each change shows what the policy says today. */
export function MakeAChange({ open, employees, address }: { open: Open; employees: string; address: string }) {
  const CHANGES: { title: string; detail: string; action: PolicyAction }[] = [
    {
      title: 'Add an employee',
      detail: 'See the new price before you agree',
      action: {
        kind: 'change',
        title: 'Add an employee',
        now: { label: 'Employees', value: employees },
        icon: 'person',
      },
    },
    {
      title: 'Change your address',
      detail: 'Moving shop or adding a site',
      action: { kind: 'change', title: 'Change your address', now: { label: 'Address', value: address }, icon: 'shop' },
    },
    {
      title: 'Get a certificate',
      detail: 'For a landlord, market or event',
      action: { kind: 'document', name: 'Certificate of insurance' },
    },
    { title: 'Make a claim', detail: 'We’re here any time of day', action: { kind: 'claim' } },
  ];
  return (
    <Card aria-labelledby="make-a-change-title" className="flex flex-col gap-4 px-6 py-6 sm:px-8 sm:py-7">
      <h2 id="make-a-change-title" className="m-0 text-lg font-semibold">
        Make a change
      </h2>
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
        {CHANGES.map((c) => (
          <li key={c.title} className="flex">
            <button
              type="button"
              onClick={() => open(c.action)}
              className="flex w-full cursor-pointer flex-col gap-1.5 rounded-xl border border-line bg-surface p-4 text-left text-ink transition-[border-color,box-shadow] duration-150 hover:border-doc-hover hover:shadow-[0_4px_12px_-4px_rgb(29_78_216/0.18)]"
            >
              <strong className="text-sm font-semibold">{c.title}</strong>
              <span className="text-[13px] text-slate">{c.detail}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="m-0 text-[13px] text-muted">
        Any change shows the new price first. Nothing changes until you agree.
      </p>
    </Card>
  );
}

const DOCUMENTS = ['Certificate of insurance', 'Policy schedule', 'Policy summary (IPID)'];

/** The policy documents, in the aside. */
export function Documents({ open }: { open: Open }) {
  return (
    <Card aria-labelledby="documents-title" className="flex flex-col gap-3 p-6">
      <h2 id="documents-title" className="m-0 text-base font-semibold">
        Documents
      </h2>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {DOCUMENTS.map((name) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => open({ kind: 'document', name, printable: name === 'Policy schedule' })}
              className="group flex w-full cursor-pointer items-center gap-3 rounded-lg text-left text-ink"
            >
              <DocTile />
              <span className="text-sm font-medium group-hover:text-keel-blue group-hover:underline">{name}</span>
            </button>
          </li>
        ))}
      </ul>
      <TextButton
        className={`${link} self-start pt-1`}
        onClick={() => open({ kind: 'document', name: 'All documents', printable: true })}
      >
        All documents
      </TextButton>
    </Card>
  );
}

/** What has happened on the policy, newest first. */
export function RecentActivity({ events }: { events: ActivityEvent[] }) {
  return (
    <Card aria-labelledby="activity-title" className="flex flex-col p-6">
      <h2 id="activity-title" className="m-0 mb-1 text-base font-semibold">
        Recent activity
      </h2>
      {events.length ? (
        <ol className="m-0 list-none p-0">
          {events.map((e, i) => (
            <li key={e.id} className={`flex gap-3 py-3 ${i ? 'border-t border-line' : ''}`}>
              <span aria-hidden="true" className="mt-[7px] h-2 w-2 flex-none rounded-full bg-keel-blue" />
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="text-sm font-medium">{e.title}</span>
                <span className="text-[13px] text-muted tabular-nums">{e.detail}</span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="m-0 py-3 text-sm text-slate">Nothing yet.</p>
      )}
    </Card>
  );
}
