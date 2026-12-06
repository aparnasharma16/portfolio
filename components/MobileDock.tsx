'use client';

import { IntentLink } from '@/components/IntentLink';
import { isActivePath, navIcons } from '@/components/navIcons';
import type { NavLink } from '@/lib/portfolio-data';
import { usePathname } from 'next/navigation';
import { useState, type CSSProperties } from 'react';

/**
 * Floating bottom navigation for small screens: thumb-reachable, always visible, every
 * tab labelled (icons alone are ambiguous), and the active tab's pill slides between items.
 * Every tab prefetches up front (touch has no hover to signal intent), and the pill moves on
 * tap rather than when the new page arrives, and the page swaps without a cross-fade, so a
 * tap always answers at once.
 */
/** Dock taps skip the page cross-fade (see SiteShell). */
const INSTANT = ['instant'];

export function MobileDock({ nav }: { nav: readonly NavLink[] }) {
  const pathname = usePathname();
  // The tapped tab, until the route changes; then the pathname is the truth again.
  const [tapped, setTapped] = useState<{ href: string; from: string } | null>(null);
  const current = tapped && tapped.from === pathname ? tapped.href : pathname;
  const activeIndex = nav.findIndex((item) => isActivePath(current, item.href));
  // Tab width: 3.9rem, shrinking on very narrow phones (320px) so the dock never overflows.
  // The viewport minus the nav's side padding, the list's padding and its border.
  const tabWidth = { '--tab': `min(3.9rem, calc((100vw - 2rem - 2px) / ${nav.length}))` };

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-[max(0.875rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-3 sm:hidden print:hidden"
    >
      {/* `data-mini-dock`: on phones the mini avatar (MiniMe) lives on top of the dock. */}
      <ul
        data-mini-dock
        style={tabWidth as CSSProperties}
        className="relative flex items-center rounded-full border border-[var(--border)] bg-[var(--background)] p-1 elevation-dock"
      >
        {/* One pill behind the active tab; tabs are equal width, so it slides by index. */}
        {activeIndex >= 0 ? (
          <li
            aria-hidden
            className="pointer-events-none absolute top-1 left-1 h-12 w-(--tab) rounded-full bg-[var(--foreground)] transition-[translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ translate: `${activeIndex * 100}% 0` }}
          />
        ) : null}
        {nav.map((item) => {
          const active = isActivePath(current, item.href);
          const Icon = navIcons[item.href];
          return (
            <li key={item.href}>
              <IntentLink
                eager
                href={item.href}
                transitionTypes={INSTANT}
                aria-current={isActivePath(pathname, item.href) ? 'page' : undefined}
                onClick={() => setTapped({ href: item.href, from: pathname })}
                className={`relative flex h-12 w-(--tab) touch-manipulation flex-col items-center justify-center gap-1 rounded-full text-micro leading-none font-medium transition-colors ${
                  active
                    ? 'text-[var(--background)]'
                    : 'text-[var(--muted-fg)] hover:text-[var(--foreground)] active:scale-95 motion-reduce:active:scale-100'
                }`}
              >
                <Icon className="relative h-[1.1rem] w-[1.1rem]" />
                <span className="relative">{item.label}</span>
              </IntentLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
