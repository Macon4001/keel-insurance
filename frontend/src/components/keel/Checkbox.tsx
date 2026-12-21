import { cx } from './cx';
import { TickIcon } from './icons';

type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> & {
  /** sm: 16px, for dense lists like the demo controls. md: 20px, for form agreements. */
  size?: 'sm' | 'md';
};

/**
 * A real checkbox drawn in Keel's tick-box style (the same as CoverCard), so it matches the theme
 * in light and dark instead of the browser's own box. Red edge when aria-invalid.
 */
export function Checkbox({ size = 'md', className, ...props }: CheckboxProps) {
  return (
    <span className={cx('inline-grid flex-none place-items-center', className)}>
      <input
        type="checkbox"
        {...props}
        className={cx(
          'peer m-0 box-border cursor-pointer appearance-none rounded-[5px] border-[1.5px] border-tick-border bg-field-bg [grid-area:1/1]',
          size === 'sm' ? 'size-4' : 'size-5',
          'motion-safe:transition-colors motion-safe:duration-150 hover:border-keel-blue',
          'checked:border-keel-blue checked:bg-keel-blue aria-invalid:border-alert',
          'disabled:cursor-default disabled:opacity-50 disabled:hover:border-tick-border',
        )}
      />
      <TickIcon
        size={size === 'sm' ? 11 : 13}
        strokeWidth={2.4}
        className="pointer-events-none text-on-blue opacity-0 [grid-area:1/1] peer-checked:opacity-100 motion-safe:transition-opacity motion-safe:duration-150"
      />
    </span>
  );
}
