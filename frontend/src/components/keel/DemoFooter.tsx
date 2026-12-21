/**
 * The footer on every page: says plainly that Keel isn't a real insurer. On a phone it leaves room
 * at the bottom for the round demo-controls button, so the button never covers the words.
 */
export function DemoFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-surface print:hidden">
      <p className="mx-auto my-0 max-w-[1200px] px-6 py-5 text-xs max-sm:pb-[72px] leading-[1.6] text-muted">
        Keel is a demo insurer created for a design exercise. Not authorised or regulated, and no real cover is provided.
      </p>
    </footer>
  );
}
