/** Where the dark theme is remembered once chosen. No entry means light, the default. */
export const THEME_KEY = 'keel-theme';

export type Theme = 'light' | 'dark';

/**
 * Runs in <head> before the first paint (see app/layout.tsx), so a page saved as dark never flashes
 * light. Light is the default whatever the device setting; the page is dark only when the customer
 * chose it with the top-bar switch.
 */
export const THEME_SCRIPT = `(function(){var t=null;try{t=localStorage.getItem("${THEME_KEY}")}catch(e){}document.documentElement.dataset.theme=t==="dark"?"dark":"light"})()`;
