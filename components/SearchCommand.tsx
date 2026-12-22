'use client';

import { IconTooltip } from '@/components/IconTooltip';
import { SearchIcon } from '@/components/icons';
import { lazyDialog } from '@/components/lazyDialog';
import { Suspense, useCallback, useEffect, useState } from 'react';

const loadPalette = () => import('@/components/SearchPalette');
/** Fetch the chunk early. A failure here is silent: opening the palette reports it. */
const warmPalette = () => void loadPalette().catch(() => {});
const SearchPalette = lazyDialog(loadPalette);
const OPEN_EVENT = 'portfolio:open-search';

/** Opens the search palette from anywhere (e.g. the 404 page). */
export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/**
 * The search trigger and ⌘K / Ctrl K shortcut. The palette itself (commands, search
 * index, icons, dialog) is a separate chunk, fetched only on a sign of intent: hovering
 * or focusing the trigger, or pressing ⌘ / Ctrl (the first half of the shortcut). Visitors
 * who never search never download it.
 */
export function SearchCommand() {
  // `session` remounts the palette on every opening, so it starts with a fresh query
  // and recents; 0 means it hasn't been needed yet.
  const [session, setSession] = useState(0);
  const [open, setOpen] = useState(false);

  const openPalette = useCallback(() => {
    setSession((count) => count + 1);
    setOpen(true);
  }, []);

  // ⌘K / Ctrl+K toggles the palette from anywhere. The modifier alone warms the chunk.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Meta' || event.key === 'Control') warmPalette();
      else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) setOpen(false);
        else openPalette();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_EVENT, openPalette);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_EVENT, openPalette);
    };
  }, [open, openPalette]);

  return (
    <>
      <button
        type="button"
        onClick={openPalette}
        onPointerEnter={warmPalette}
        onFocus={warmPalette}
        className="group touch-target flex h-full items-center gap-1.5 rounded-r-full pr-2.5 pl-2 text-[var(--muted-fg)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)] sm:pr-1"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
      >
        <SearchIcon className="h-3.5 w-3.5" />
        {/* Text, not `aria-label`: the name then includes the shortcut shown beside it. */}
        <span className="sr-only">Search the site</span>
        <kbd className="hidden rounded bg-[var(--secondary)] px-1.5 py-px font-sans text-caption font-medium sm:pointer-fine:inline">
          <span className="not-mac:hidden">⌘K</span>
          <span className="mac:hidden">Ctrl K</span>
        </kbd>
        <IconTooltip side="bottom" label="Search the site" />
      </button>

      {session > 0 ? (
        <Suspense>
          <SearchPalette key={session} open={open} onClose={() => setOpen(false)} />
        </Suspense>
      ) : null}
    </>
  );
}
