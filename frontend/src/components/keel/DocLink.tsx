import { cx } from './cx';
import { DocIcon } from './icons';

const frame =
  'flex w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3.5 text-left text-ink no-underline transition-[border-color,box-shadow] duration-150 hover:border-doc-hover hover:shadow-[0_4px_12px_-4px_rgb(29_78_216/0.18)]';

/** The harbour tile with a document icon. */
export function DocTile() {
  return (
    <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-harbour text-keel-blue">
      <DocIcon />
    </span>
  );
}

/**
 * A document: icon tile, name, and meta underneath ("IPID · 2 pages"). A link when given `href`,
 * otherwise a button.
 */
export function DocLink({
  name,
  meta,
  href,
  onClick,
  className,
}: {
  name: string;
  meta?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
}) {
  const body = (
    <>
      <DocTile />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{name}</span>
        {meta && <span className="text-xs text-muted tabular-nums">{meta}</span>}
      </span>
    </>
  );
  return href ? (
    <a href={href} className={cx(frame, className)}>
      {body}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={cx(frame, 'cursor-pointer', className)}>
      {body}
    </button>
  );
}
