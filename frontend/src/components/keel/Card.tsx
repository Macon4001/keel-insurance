'use client';

import { useId, useSyncExternalStore } from 'react';
import { cx } from './cx';

type SectionProps = React.HTMLAttributes<HTMLElement> & {
  as?: 'section' | 'div' | 'aside' | 'article' | 'form';
  /** For `as="form"`. */
  noValidate?: boolean;
};

/** The white card: 1px line border, 16px radius, soft shadow. Padding is the caller's. */
export function Card({ as: As = 'section', className, ...rest }: SectionProps) {
  return <As className={cx('rounded-2xl border border-line bg-surface shadow-card', className)} {...rest} />;
}

const NAVY_PADDING = {
  /** 40px, for the price cards in the main column. */
  lg: { card: 'px-6 pt-8 sm:px-10 sm:pt-10', waves: '-mx-6 mt-7 h-[60px] w-[calc(100%+48px)] sm:-mx-10 sm:w-[calc(100%+80px)]' },
  /** 24px, for the cards in the aside. */
  md: { card: 'px-6 pt-6', waves: '-mx-6 mt-7 h-14 w-[calc(100%+48px)]' },
} as const;

/**
 * The navy card: used once a screen, for the price or the policy. White text; put labels in
 * `text-navy-label` and secondary text in `text-navy-text`. Ends in the hatched waves.
 */
export function NavyCard({
  as: As = 'section',
  padding = 'lg',
  className,
  children,
  ...rest
}: SectionProps & { padding?: keyof typeof NAVY_PADDING }) {
  const p = NAVY_PADDING[padding];
  return (
    <As
      className={cx('relative overflow-hidden rounded-[20px] text-white shadow-navy', p.card, className)}
      style={{ background: 'var(--navy-gradient)' }}
      {...rest}
    >
      {children}
      <Waves className={p.waves} />
    </As>
  );
}

/** The waves repeat every 400 units: the drift slides by exactly this much, so the loop has no seam. */
const PERIOD = 400;
/** Drawn from one period left of the card to 1200, so the drift never shows an end. */
const FROM = -PERIOD;
const TO = 1200;

/** [amplitude, swells per period, phase]: whole swells per period, so every shape repeats seamlessly. */
type Swell = [number, number, number];

const n = (v: number) => Math.round(v * 100) / 100;

/**
 * A wave line from FROM to TO: the sum of the swells, sampled every 20 units and joined with smooth
 * curves (Catmull-Rom). Every line has the same commands in the same order, so one can morph
 * into another.
 */
function wave(mid: number, swells: Swell[]) {
  const y = (x: number) => mid + swells.reduce((sum, [amp, k, phase]) => sum + amp * Math.sin((2 * Math.PI * k * x) / PERIOD + phase), 0);
  const step = 20;
  const pts: [number, number][] = [];
  for (let x = FROM - step; x <= TO + step; x += step) pts.push([x, y(x)]);
  let d = `M${FROM} ${n(pts[1][1])}`;
  for (let i = 1; i < pts.length - 2; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    d += ` C ${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)}, ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)}, ${n(p2[0])} ${n(p2[1])}`;
  }
  return d;
}

/** A wave's shapes in turn: it wiggles from one to the next and back to the first. */
function frames(mid: number, shapes: Swell[][]) {
  const lines = shapes.map((swells) => wave(mid, swells));
  const loop = [...lines, lines[0]];
  return {
    line: lines[0],
    fill: `${lines[0]} L${TO} 60 L${FROM} 60 Z`,
    lineValues: loop.join(';'),
    fillValues: loop.map((l) => `${l} L${TO} 60 L${FROM} 60 Z`).join(';'),
  };
}

const FRONT = frames(26, [
  [[7, 2, 0], [3, 1, 0.6]],
  [[6, 2, 0.4], [4, 1, 1.4]],
  [[7.5, 2, -0.3], [2.5, 1, 2.3]],
]);
const BACK = frames(31, [
  [[5.5, 2, 1.6], [3, 1, 0.4]],
  [[6.5, 2, 1.9], [2, 1, 1.3]],
  [[5, 2, 1.3], [3.5, 1, 2.1]],
]);

const reducedMotion = '(prefers-reduced-motion: reduce)';
const subscribeMotion = (onChange: () => void) => {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/** Eases each step of a wiggle in and out, so the line never jerks. */
const EASE = { calcMode: 'spline', keyTimes: '0;0.333;0.667;1', keySplines: '0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1' } as const;

/**
 * The hatched wave footer: a 45° line pattern under a wave, from the reference designs, with a
 * fainter second wave behind it. The two drift in opposite directions and their lines wiggle,
 * each morphing through its own shapes, so the water moves rather than scrolls. The drawing is
 * cropped, not stretched, so the waves keep their shape on a phone. For reduced motion the waves
 * stay still, and the wiggle is only added in the browser once the setting is known.
 */
export function Waves({ className }: { className?: string }) {
  // Each card needs its own pattern id, or every card would draw with the first one's.
  const id = `keel-hatch-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const still = useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedMotion).matches, () => true);
  const wiggle = (values: string, dur: string) =>
    still ? null : <animate attributeName="d" values={values} dur={dur} repeatCount="indefinite" {...EASE} />;
  return (
    <svg viewBox="0 0 800 60" preserveAspectRatio="xMinYMax slice" aria-hidden="true" focusable="false" className={cx('block', className)}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(147,197,253,0.4)" strokeWidth="1.2" />
        </pattern>
      </defs>
      <g className="motion-safe:animate-[waves-drift_34s_linear_infinite_reverse]">
        <path d={BACK.fill} fill="rgba(255,255,255,0.05)">
          {wiggle(BACK.fillValues, '14s')}
        </path>
        <path d={BACK.line} fill="none" stroke="rgba(147,197,253,0.35)" strokeWidth="1.25" vectorEffect="non-scaling-stroke">
          {wiggle(BACK.lineValues, '14s')}
        </path>
      </g>
      <g className="motion-safe:animate-[waves-drift_26s_linear_infinite]">
        <path d={FRONT.fill} fill={`url(#${id})`}>
          {wiggle(FRONT.fillValues, '10s')}
        </path>
        <path d={FRONT.line} fill="none" stroke="rgba(147,197,253,0.6)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
          {wiggle(FRONT.lineValues, '10s')}
        </path>
      </g>
    </svg>
  );
}
