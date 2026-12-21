import type { WaterlineStep } from './keel/waterline-steps';

/** What the top bar shows on the right. */
export type TopBarSlot = 'progress' | 'secure' | 'help' | 'account';

export type RouteChrome = { slot: TopBarSlot; waterline?: WaterlineStep };

/**
 * The chrome for each route, by URL alone, so the server renders the right top bar and waterline
 * and nothing jumps while the saved journey loads. Checking the answers and waiting for the
 * price both belong to the last step, "Your quote".
 */
export const ROUTE_CHROME: Record<string, RouteChrome> = {
  '/quote/activity': { slot: 'progress', waterline: 0 },
  '/quote/business': { slot: 'progress', waterline: 1 },
  '/quote/cover': { slot: 'progress', waterline: 2 },
  '/quote/details': { slot: 'progress', waterline: 3 },
  '/quote/summary': { slot: 'progress', waterline: 4 },
  '/quote/generating': { slot: 'progress', waterline: 4 },
  '/quote/review': { slot: 'progress', waterline: 4 },
  '/buy/checkout': { slot: 'secure' },
  '/buy/confirmation': { slot: 'help' },
  '/policy': { slot: 'account' },
};

export function chromeFor(pathname: string): RouteChrome {
  return ROUTE_CHROME[pathname] ?? { slot: 'help' };
}
