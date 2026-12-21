import { cx } from './cx';
import { TickIcon } from './icons';
import { BOAT, MARK } from './marks';
import { WATERLINE_STEPS, stepState, type WaterlineStep } from './waterline-steps';

/** The boat from the mark, without its tile. Takes its colour from `currentColor`. */
export function Boat({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      width={BOAT.width}
      height={BOAT.height}
      viewBox={BOAT.viewBox}
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
    >
      <path d={MARK.sails} fill="currentColor" />
      <path d={MARK.hull} fill="currentColor" />
      <path d={MARK.keel} fill="currentColor" />
    </svg>
  );
}

type State = ReturnType<typeof stepState>;

/**
 * The 28px disc that leads each badge: a tick, the boat, or the step's number. Centred on the badge.
 * On a phone the other steps' discs are 24px, to leave the current step room for its name.
 */
function Disc({ state, n }: { state: State; n: number }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'flex size-7 flex-none items-center justify-center rounded-full text-xs font-semibold tabular-nums',
        state === 'done' && 'bg-keel-blue text-on-blue',
        state === 'current' && 'bg-on-blue text-keel-blue',
        state === 'todo' && 'border border-navy-text bg-surface text-muted dark:border-field',
        state !== 'current' && 'max-sm:size-6 max-sm:text-[11px]',
      )}
    >
      {state === 'done' && <TickIcon size={14} strokeWidth={2.4} />}
      {state === 'current' && (
        <Boat className="h-[17px] w-[19px] translate-y-px origin-[50%_85%] motion-safe:animate-[waterline-bob_3.2s_ease-in-out_infinite]" />
      )}
      {state === 'todo' && n}
    </span>
  );
}

/**
 * Progress as a voyage, in a card the width of the page below it. Each step is a badge: done steps
 * carry a tick, the current one is solid Keel Blue with the boat aboard, and the steps ahead show
 * their number. Lines join the badges, blue for water already sailed, pale for what's ahead, and
 * share the room between them equally. Below 1024px only the current badge keeps its name, so the row
 * never wraps; the other names stay for screen readers.
 */
export function Waterline({ current }: { current: WaterlineStep }) {
  return (
    <nav aria-label="Progress" className="mx-auto w-full max-w-[1200px] px-4 pt-6 sm:px-6">
      <ol className="m-0 flex list-none items-center rounded-2xl border border-line bg-surface px-2 py-2.5 shadow-card sm:px-4 sm:py-3">
        {WATERLINE_STEPS.map((name, i) => {
          const state = stepState(i, current);
          const isLast = i === WATERLINE_STEPS.length - 1;
          return (
            <li key={name} aria-current={state === 'current' ? 'step' : undefined} className={cx('flex items-center', !isLast && 'flex-auto', state === 'current' && 'min-w-0')}>
              <span
                className={cx(
                  'inline-flex h-10 items-center gap-2 rounded-full p-1.5 text-sm leading-none whitespace-nowrap',
                  'motion-safe:transition-colors motion-safe:duration-500',
                  state === 'done' && 'flex-none bg-harbour font-medium text-keel-blue lg:pr-4',
                  state === 'current' && 'min-w-0 bg-keel-blue pr-4 font-semibold text-on-blue shadow-[0_6px_16px_-6px_rgba(29,78,216,0.55)] max-sm:h-9 max-sm:gap-1.5 max-sm:pr-3 max-sm:text-[13px]',
                  state === 'todo' && 'flex-none border border-line bg-surface text-slate lg:pr-4',
                  // On a phone the other steps are bare discs, so the current one has room for its name.
                  state !== 'current' && 'max-sm:h-auto max-sm:border-0 max-sm:bg-transparent max-sm:p-0',
                )}
              >
                <Disc state={state} n={i + 1} />
                <span className={cx(state === 'current' ? 'truncate' : 'max-lg:sr-only')}>{name}</span>
                {state === 'done' && <span className="sr-only"> (done)</span>}
                {state === 'current' && <span className="sr-only">, step {i + 1} of {WATERLINE_STEPS.length}</span>}
              </span>
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cx(
                    'mx-0.5 h-0.5 min-w-1.5 flex-1 rounded-full sm:mx-3 sm:min-w-3',
                    'motion-safe:transition-colors motion-safe:duration-500',
                    i < current ? 'bg-keel-blue' : 'bg-navy-soft dark:bg-line',
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
