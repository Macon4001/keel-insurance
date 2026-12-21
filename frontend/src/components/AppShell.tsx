'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { AccountNav } from './AccountNav';
import { SiteFooter, HelpMenu, ProgressSaved, SecureCheckout, SingleColumn, TopBar, TopBarDivider, Waterline } from './keel';
import { Card } from './keel/Card';
import { chromeFor, type TopBarSlot } from './route-chrome';

function Slot({ slot }: { slot: TopBarSlot }) {
  switch (slot) {
    case 'progress':
      return (
        <>
          <ProgressSaved />
          <TopBarDivider />
          <HelpMenu />
        </>
      );
    case 'secure':
      return (
        <>
          <SecureCheckout />
          <TopBarDivider />
          <HelpMenu />
        </>
      );
    case 'account':
      return <AccountNav />;
    default:
      return <HelpMenu />;
  }
}

/** Skip link, top bar and waterline: rendered from the URL, outside the browser-only journey. */
export function RouteChrome() {
  const { slot, waterline } = chromeFor(usePathname());
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-surface px-4 py-3 text-sm font-medium text-keel-blue focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <div className="print:hidden">
        <TopBar>
          <Slot slot={slot} />
        </TopBar>
        {waterline !== undefined && <Waterline current={waterline} />}
      </div>
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // A new page has arrived: show it again after a start-over fade (see useStartOver).
  useEffect(() => {
    document.getElementById('main')?.removeAttribute('data-leaving');
  }, [pathname]);
  return <ShellFrame>{children}</ShellFrame>;
}

/** The page's main area and footer, shared by the real shell and the placeholder. */
function ShellFrame({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

/**
 * What the server sends, and what shows until the saved journey has loaded in the browser: a
 * plain card where the step will be, so the step replaces it without the page jumping.
 */
export function ShellPlaceholder() {
  return (
    <ShellFrame>
      <SingleColumn>
        <Card className="p-10">
          <p className="m-0 text-sm text-slate" role="status">
            Loading your quote…
          </p>
          <div aria-hidden="true" className="mt-6 flex flex-col gap-3">
            <div className="h-8 w-3/4 rounded-lg bg-harbour" />
            <div className="h-5 w-1/2 rounded-lg bg-harbour" />
            <div className="mt-6 h-12 w-full rounded-[10px] bg-harbour" />
          </div>
          <noscript>
            <p className="mt-6">This quote needs JavaScript turned on.</p>
          </noscript>
        </Card>
      </SingleColumn>
    </ShellFrame>
  );
}
