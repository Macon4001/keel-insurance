import { Card } from '@/components/keel';
import { cx } from '@/components/keel/cx';
import { CHECKOUT } from '@/data/fixtures';
import { formatMoney } from '@/lib/format';

/**
 * "How would you like to pay?" Online we take monthly payments, so monthly is chosen and paying once
 * a year is shown but can't be picked here: it's arranged by phone. It has no price: the fixtures don't give one.
 */
export function PayFrequency({ monthlyPence }: { monthlyPence: number }) {
  return (
    <Card className="px-6 py-7 sm:px-10 sm:py-8">
      <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0">
        <legend className="float-left mb-4 w-full p-0 text-lg font-semibold">How would you like to pay?</legend>
        <div className="clear-both flex flex-wrap gap-3">
          <Choice
            title="Monthly"
            price={formatMoney(monthlyPence)}
            sub={`${CHECKOUT.instalments} payments, first one today`}
            checked
          />
          <Choice title="Once a year" sub="Arrange by phone" disabled />
        </div>
      </fieldset>
    </Card>
  );
}

function Choice({
  title,
  price,
  sub,
  checked,
  disabled,
}: {
  title: string;
  price?: string;
  sub: string;
  checked?: boolean;
  disabled?: boolean;
}) {
  return (
    <label
      className={cx(
        'flex flex-[1_1_240px] items-start gap-3.5 rounded-xl px-5 py-[18px]',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-keel-blue',
        checked
          ? 'border-2 border-keel-blue bg-harbour'
          : disabled
            ? 'cursor-not-allowed border border-line bg-page'
            : 'cursor-pointer border border-field bg-field-bg',
      )}
    >
      <input
        type="radio"
        name="frequency"
        value={title}
        checked={!!checked}
        disabled={disabled}
        readOnly
        className="mt-0.5 h-[18px] w-[18px] flex-none accent-keel-blue focus-visible:outline-none disabled:cursor-not-allowed"
      />
      <span className="flex flex-1 flex-col gap-1">
        <strong className={cx('text-[15px] font-semibold', disabled && 'text-muted')}>{title}</strong>
        {price && <span className="text-[22px] font-semibold tracking-[-0.02em] tabular-nums">{price}</span>}
        <span className={cx('text-[13px]', disabled ? 'text-muted' : 'text-slate')}>{sub}</span>
      </span>
    </label>
  );
}
