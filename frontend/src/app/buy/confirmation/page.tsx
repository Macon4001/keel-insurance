'use client';

import { useEffect, useRef, useState } from 'react';
import { formatDayMonth, nextPaymentDate } from '@/components/checkout/billing';
import { Button, ButtonLink, Card, DocLink, NavyCard, Note, TextButton } from '@/components/keel';
import { TickIcon } from '@/components/keel/icons';
import { PolicyDocument } from '@/components/PolicyDocument';
import { formatDate, formatMoney } from '@/lib/format';
import { STEP_PATHS } from '@/journey/selectors';
import { useStartOver } from '@/journey/useStartOver';
import { useStep } from '@/journey/useStep';

/** The four documents. The policy schedule prints from this page; the others are in the customer's email. */
const DOCUMENTS = [
  { name: 'Certificate of insurance', meta: 'PDF · 1 page' },
  { name: 'Policy schedule', meta: 'PDF · 3 pages', prints: true },
  { name: 'Policy summary', meta: 'IPID · 2 pages' },
  { name: 'Policy wording', meta: 'PDF · 24 pages' },
] as const;

export default function ConfirmationPage() {
  const { state, reachable } = useStep('confirmation');
  const startOver = useStartOver();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [missingDoc, setMissingDoc] = useState<string>();

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const policy = state.policy;
  const payment = state.payment;

  // "Save as PDF" names the file after the page title, so name it after the policy.
  const reference = policy?.reference;
  useEffect(() => {
    if (!reference) return;
    const before = document.title;
    document.title = `Keel Insurance policy ${reference}`;
    return () => {
      document.title = before;
    };
  }, [reference]);
  if (!reachable && !policy) return null;
  if (!policy || !payment) return null;

  const a = state.answers;
  const monthly = formatMoney(policy.monthlyPence);
  const paidToday = formatMoney(payment.amountPence ?? policy.monthlyPence);

  const steps = [
    { title: 'Documents sent', body: 'Check your inbox for your policy schedule and certificate.', done: true },
    {
      title: 'Show your certificate if asked',
      body: 'Landlords and markets often want proof of public liability. Download it below.',
    },
    {
      title: `Next payment: ${monthly} on ${formatDayMonth(nextPaymentDate(policy.coverStart))}`,
      body: `Taken automatically from your card ending ${payment.cardLast4}.`,
    },
    {
      title: 'We’ll remind you before renewal',
      body: `30 days before ${formatDate(policy.coverEnd)}, with your new price and any changes.`,
    },
  ];

  return (
    <>
      {/* On paper the whole page gives way to the formal policy schedule. */}
      <PolicyDocument answers={a} policy={policy} payment={payment} />

      <div className="mx-auto flex w-full max-w-[880px] flex-col gap-6 px-4 pt-8 pb-16 sm:px-6 sm:pt-12 print:hidden">
        <NavyCard aria-labelledby="covered-title">
          <div className="flex flex-col items-center text-center sm:pt-2">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/12"
            >
              <TickIcon size={28} strokeWidth={2.5} />
            </span>
            <h1
              id="covered-title"
              ref={headingRef}
              tabIndex={-1}
              className="mt-5.5 mb-0 text-[34px] font-semibold tracking-[-0.03em] sm:text-[44px]"
            >
              You&rsquo;re covered.
            </h1>
            <p className="mt-3.5 mb-0 max-w-[520px] text-[17px] leading-[1.55] text-navy-soft">
              {a.businessName} is insured from {formatDate(policy.coverStart)}. We&rsquo;ve emailed your documents to{' '}
              <span className="[overflow-wrap:anywhere]">{a.email}</span>.
            </p>
            <ul className="mt-6 mb-0 flex list-none flex-wrap justify-center gap-2.5 p-0">
              {[`Policy ${policy.reference}`, `${paidToday} paid today`].map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-sm tabular-nums"
                >
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </NavyCard>

        <Card aria-labelledby="next-title" className="flex flex-col gap-5 px-6 py-7 sm:px-10 sm:py-8">
          <h2 id="next-title" className="m-0 text-lg font-semibold">
            What happens next
          </h2>
          <ol className="m-0 flex list-none flex-col p-0">
            {steps.map((s, i) => (
              <li key={s.title} className={`flex gap-4 py-3.5 ${i ? 'border-t border-line' : ''}`}>
                <span
                  className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-[13px] font-semibold tabular-nums ${
                    s.done ? 'bg-steady-tint text-steady' : 'bg-harbour text-keel-blue'
                  }`}
                >
                  {s.done ? (
                    <>
                      <TickIcon size={14} />
                      <span className="sr-only">Done:</span>
                    </>
                  ) : (
                    <span aria-hidden="true">{i + 1}</span>
                  )}
                </span>
                <span className="flex flex-col gap-0.5">
                  <strong className="text-[15px] font-semibold tabular-nums">{s.title}</strong>
                  <span className="text-sm text-slate tabular-nums">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>
        </Card>

        <Card aria-labelledby="docs-title" className="flex flex-col gap-4 px-6 py-7 sm:px-10 sm:py-8">
          <h2 id="docs-title" className="m-0 text-lg font-semibold">
            Your documents
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {DOCUMENTS.map((d) => (
              <DocLink
                key={d.name}
                name={d.name}
                meta={d.meta}
                onClick={() => {
                  if ('prints' in d) {
                    setMissingDoc(undefined);
                    window.print();
                  } else setMissingDoc(d.name);
                }}
              />
            ))}
          </div>
          <div aria-live="polite">
            {missingDoc && (
              <Note>
                Your {missingDoc.toLowerCase()} is in the email we sent to{' '}
                <span className="[overflow-wrap:anywhere]">{a.email}</span>. You can print the policy schedule here, or
                save it as a PDF.
              </Note>
            )}
          </div>
        </Card>

        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href={STEP_PATHS.policy}>Go to your policy</ButtonLink>
          <Button variant="secondary" onClick={() => window.print()}>
            Download all documents
          </Button>
        </div>
        <div className="flex justify-center">
          <TextButton className="text-sm" onClick={() => startOver()}>
            Start a new quote
          </TextButton>
        </div>
      </div>
    </>
  );
}
