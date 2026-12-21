/**
 * The Keel marks, from keel-designs/assets. Plain data, so the logo component and the favicon
 * script (scripts/render-icons.ts) draw exactly the same shapes.
 */

/**
 * Logo A, "Sail and keel": a white sloop on a flat Keel Blue tile, the same blue as the buttons and
 * the step pill, so the mark and the page read as one brand. 48 × 48. A tall mainsail with a
 * curved leech, a smaller jib ahead of the mast, a rounded hull and a tapered keel fin under the
 * mast. Every shape is filled (no strokes), so it stays crisp down to a 16px favicon. The drawing
 * is centred on the tile.
 */
export const MARK = {
  viewBox: '0 0 48 48',
  tile: {
    rx: 12,
    /** Keel Blue, fixed: the brand colour stays the same in the dark theme and in favicons. */
    fill: '#1D4ED8',
  },
  sails: 'M25 7C30 12.2 34 19.4 35.5 27H25Z M23 12V27H14.5C16.9 21.6 19.7 16.4 23 12Z',
  hull: 'M9 30H39C37.6 33.6 35.6 35.5 32.5 35.5H15.5C12.4 35.5 10.4 33.6 9 30Z',
  keel: 'M22.5 35H25.5L24.8 41.3C24.7 42.2 23.3 42.2 23.2 41.3Z',
} as const;

/** The boat alone, without its tile: the mark's shapes, framed tight. 34 × 31. */
export const BOAT = {
  viewBox: '4 6 40 36.5',
  width: 34,
  height: 31,
} as const;

/**
 * The mark as a standalone SVG document, for favicons. `rx` rounds the tile (the default, as in the
 * logo); pass 0 for a square tile that a platform rounds itself, such as the iOS home screen icon.
 */
export function markSvg({ rx = MARK.tile.rx, boat = '#FFFFFF' }: { rx?: number; boat?: string } = {}) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="${MARK.viewBox}">`,
    `<rect width="48" height="48" rx="${rx}" fill="${MARK.tile.fill}"/>`,
    `<path d="${MARK.sails}" fill="${boat}"/>`,
    `<path d="${MARK.hull}" fill="${boat}"/>`,
    `<path d="${MARK.keel}" fill="${boat}"/>`,
    `</svg>`,
  ].join('');
}
