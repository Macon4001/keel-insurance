/** Where a chosen theme is kept. No entry means "follow the device". */
export const THEME_KEY = 'keel-theme';

export type Theme = 'light' | 'dark';

/**
 * Runs in <head> before the first paint (see app/layout.tsx), so a dark page never flashes light.
 * Sets data-theme on <html> from the saved choice, or from the device setting when there isn't
 * one, and keeps following the device while nothing is saved.
 */
export const THEME_SCRIPT = `(function(){var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)");function s(){var t=null;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}d.dataset.theme=t==="dark"||t==="light"?t:m.matches?"dark":"light"}s();m.addEventListener("change",s)})()`;
