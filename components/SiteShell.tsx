import { MiniMeLauncher } from '@/components/MiniMeLauncher';
import { MobileDock } from '@/components/MobileDock';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { TerminalLauncher } from '@/components/TerminalLauncher';
import { ToastRegion } from '@/components/Toast';
import { primaryNav, profile } from '@/lib/portfolio-data';
import { ViewTransition, type ReactNode } from 'react';

/**
 * Page chrome shared by every route: skip link, header, footer, the mobile dock, the toast,
 * the terminal's launcher (the terminal itself loads only when opened), and the mini
 * avatar's (she loads once the page is idle).
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-[var(--background)] pb-[calc(5rem+env(safe-area-inset-bottom))] text-[var(--foreground)] sm:pb-0 print:pb-0">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-[var(--foreground)] focus:px-4 focus:py-2 focus:text-[var(--background)] print:hidden"
      >
        Skip to content
      </a>
      <SiteHeader name={profile.name} nav={primaryNav} />
      {/* The skip-link target wraps the route, not each page's <main>: client navigation keeps
          recently visited routes mounted but hidden, so a per-page id would repeat. */}
      <div id="main" className="flex-1">
        {/* Route changes cross-fade the page content (the `.page` rules in globals.css);
            the header, footer, and dock stay put. Browser back/forward doesn't animate, and
            neither do dock taps (`instant`): on phones the snapshot the fade needs costs more
            than the fade is worth, so tabs swap at once, as native tab bars do. */}
        <ViewTransition default={{ instant: 'none', default: 'page' }}>{children}</ViewTransition>
      </div>
      <SiteFooter />
      <MobileDock nav={primaryNav} />
      <ToastRegion />
      <TerminalLauncher />
      <MiniMeLauncher />
    </div>
  );
}
