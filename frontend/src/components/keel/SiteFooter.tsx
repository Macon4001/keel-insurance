/**
 * The footer on every page. On a phone it leaves room at the bottom for the round demo-controls
 * button, so the button never covers the words.
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-surface print:hidden">
      <p className="mx-auto my-0 flex max-w-[1200px] flex-wrap gap-x-4 gap-y-1 px-6 py-5 text-xs max-sm:pb-[72px] leading-[1.6] text-muted">
        <span>© 2026 Keel Insurance</span>
        <span>Insurance for independent businesses</span>
        <span>Talk to us weekdays, 8am to 6pm</span>
      </p>
    </footer>
  );
}
