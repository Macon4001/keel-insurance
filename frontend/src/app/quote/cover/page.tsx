'use client';

import { Badge, CoverCard, ErrorSummary, BY_PHONE, OptionGroup, StepIntro, StepLayout } from '@/components/keel';
import { cx } from '@/components/keel/cx';
import { InfoIcon, WarningIcon } from '@/components/keel/icons';
import { QuoteAside } from '@/components/QuoteAside';
import { StepActions, useQuestionStep } from '@/components/QuoteStep';
import { COVER } from '@/data/fixtures';
import { formatLimit, formatMoney } from '@/lib/format';

/** The price depends on the team size, asked at step 4. */
const PRICE_LATER = <span className="font-medium text-slate">After step 4</span>;

export default function CoverPage() {
  const q = useQuestionStep('cover');
  if (!q.reachable) return null;
  const a = q.state.answers;
  const ticked = Number(a.coverPublicLiability) + Number(a.coverEquipment);
  const isBakery = /bak|cake|pastr|bread/i.test(a.activity);
  const trade = isBakery ? 'retail bakery' : 'business like yours';
  const excess = formatMoney(COVER.equipmentExcessPence);

  return (
    <StepLayout aside={<QuoteAside answers={a} step={2} />}>
      <form noValidate onSubmit={q.submit} className="flex flex-col gap-6">
        <div className="pt-2 pb-1">
          <StepIntro kicker="Step 3 of 5 · about 1 minute" title="Choose your cover">
            Here&rsquo;s the cover that suits a {trade}. Tick the cover you want. Your price comes after step 4.
          </StepIntro>
        </div>
        <ErrorSummary key={q.attempt} errors={q.errors} labels={{ cover: 'Cover' }} />

        <BothCoversNotice onlyOne={ticked === 1} />

        <CoverCard
          title="Public liability"
          badge={<Badge variant="recommended">Recommended</Badge>}
          description={`If a customer is hurt or their property is damaged because of your ${isBakery ? 'bakery' : 'business'}, we cover their claim and your legal costs.`}
          price={PRICE_LATER}
          checked={a.coverPublicLiability}
          onChange={(v) => q.set('coverPublicLiability', v)}
        >
          <OptionGroup
            name="liabilityLimit"
            legend="How much cover?"
            caption="Some landlords and markets ask for £2m or more. Check your lease if you're unsure."
            value="1m"
            options={[
              { value: '1m', label: formatLimit(COVER.publicLiabilityLimitPence), sub: isBakery ? 'Most bakeries' : 'Most small shops' },
              { value: '2m', label: '£2m', disabled: true },
              { value: '5m', label: '£5m', disabled: true },
            ]}
          />
        </CoverCard>

        <CoverCard
          title="Business equipment"
          description={`${isBakery ? 'Ovens, mixers and tills' : 'Tools, machines and tills'} if they're stolen or damaged, wherever they are in your shop. You pay the first ${excess} of each claim.`}
          price={PRICE_LATER}
          checked={a.coverEquipment}
          onChange={(v) => q.set('coverEquipment', v)}
        >
          <OptionGroup
            name="equipmentLimit"
            legend="How much cover?"
            caption="Add up what it would cost to replace your equipment today."
            value="15k"
            options={[
              { value: '10k', label: '£10,000', disabled: true },
              { value: '15k', label: formatLimit(COVER.equipmentCoverPence), sub: `${excess} excess` },
              { value: '25k', label: '£25,000', disabled: true },
            ]}
          />
        </CoverCard>

        <CoverCard
          title="Stock spoilage"
          badge={<Badge variant="not-covered">Not covered</Badge>}
          description="If a fridge or freezer breaks down and your stock spoils, we pay for what you lose. Without it, you pay for the loss yourself."
          unavailable={BY_PHONE}
        />

        <StepActions ruled={false} continueLabel={q.fromSummary ? 'Save and return' : 'Continue to premises'} backHref={q.backHref} />
      </form>
    </StepLayout>
  );
}

/**
 * Above the covers, where it's read before anything is ticked: online, we quote the two covers only
 * together. Always shown, so unticking a cover doesn't push the cards about under the pointer.
 * Information (blue) to begin with; a warning (orange, with the triangle) if only one is ticked.
 * It eases between the two, and its border stays one width (the warning's heavier edge is an inset
 * ring), so the cards below never shift.
 */
function BothCoversNotice({ onlyOne }: { onlyOne: boolean }) {
  return (
    <div
      role="status"
      className={cx(
        'flex items-start gap-3.5 rounded-2xl border px-5 py-4 sm:px-6',
        'motion-safe:transition-[background-color,border-color,box-shadow,color] motion-safe:duration-300',
        !onlyOne ? 'border-keel-blue/20 bg-harbour text-note-text' : 'border-amber bg-amber-soft text-amber-text shadow-card ring-1 ring-amber ring-inset',
      )}
    >
      {!onlyOne ? (
        <InfoIcon size={20} className="mt-0.5 flex-none text-keel-blue" />
      ) : (
        <WarningIcon size={22} className="mt-px flex-none text-amber" />
      )}
      <div className="flex flex-col gap-1">
        <p className={cx('m-0 text-base font-semibold', !onlyOne && 'text-ink')}>
          {!onlyOne ? 'Online quotes include both covers.' : 'Tick both covers to get a price online.'}
        </p>
        <p className="m-0 text-[15px] leading-[1.55]">
          We can only quote public liability and business equipment together online. To get one without the other,
          talk to our team.
        </p>
      </div>
    </div>
  );
}
