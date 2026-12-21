'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { journeyStore } from '@/journey/store';

/** "Alex Morgan" → "AM". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

const LATER = ['Documents', 'Billing', 'Claims'] as const;

/**
 * The signed-in nav on the policy dashboard. Only Overview is built; the others are shown so the
 * account feels real, and say they're coming soon.
 */
export function AccountNav() {
  // The top bar renders outside the journey provider, so read the saved journey directly.
  const journey = useSyncExternalStore(journeyStore.subscribe, journeyStore.getSnapshot, journeyStore.getServerSnapshot);
  const name = journey?.answers.contactName ?? '';
  return (
    <nav aria-label="Account" className="flex items-center gap-6 text-[15px]">
      <ul className="m-0 hidden list-none items-center gap-6 p-0 md:flex">
        <li>
          <Link
            href="/policy"
            aria-current="page"
            className="inline-block border-b-2 border-keel-blue pb-1 font-semibold text-ink no-underline"
          >
            Overview
          </Link>
        </li>
        {LATER.map((label) => (
          <li key={label}>
            <span className="inline-block border-b-2 border-transparent pb-1 text-slate">
              {label}
              <span className="sr-only"> (coming soon)</span>
            </span>
          </li>
        ))}
      </ul>
      <span
        role="img"
        aria-label={name ? `Signed in as ${name}` : 'Your account'}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-[13px] font-semibold text-white"
      >
        {initials(name)}
      </span>
    </nav>
  );
}
