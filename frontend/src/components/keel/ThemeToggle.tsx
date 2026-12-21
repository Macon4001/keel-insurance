'use client';

import { useSyncExternalStore } from 'react';
import { MoonIcon, SunIcon } from './icons';
import { THEME_KEY, type Theme } from './theme';

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.dataset.theme === 'dark';
/** Unknown on the server: the head script decides before paint. */
const unknown = () => null;

/** Switches every colour at once, without each component's own colour transition. */
function applyTheme(theme: Theme) {
  const still = document.createElement('style');
  still.textContent = '*,*::before,*::after{transition:none!important}';
  document.head.appendChild(still);
  document.documentElement.dataset.theme = theme;
  void getComputedStyle(document.body).color;
  requestAnimationFrame(() => still.remove());
}

/**
 * Sun and moon button in the top bar. Choosing the theme the device already uses forgets the
 * choice, so the page goes back to following the device.
 */
export function ThemeToggle() {
  const dark = useSyncExternalStore<boolean | null>(subscribe, isDark, unknown);

  function toggle() {
    const next: Theme = isDark() ? 'light' : 'dark';
    const device: Theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try {
      if (next === device) localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the switch still works for this visit.
    }
    applyTheme(next);
  }

  return (
    <button
      type="button"
      aria-label="Dark theme"
      aria-pressed={dark ?? undefined}
      title="Light or dark theme"
      onClick={toggle}
      className="-mx-1 inline-grid size-8 cursor-pointer place-items-center rounded-lg text-slate transition-colors hover:bg-harbour hover:text-keel-blue"
    >
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </button>
  );
}
