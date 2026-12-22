'use client';

import { IconTooltip } from '@/components/IconTooltip';
import { TerminalIcon } from '@/components/icons';
import { lazyDialog } from '@/components/lazyDialog';
import { Suspense, useEffect, useState } from 'react';

const OPEN_EVENT = 'portfolio:open-terminal';

const loadTerminal = () => import('@/components/Terminal');
/** Fetch the chunk early. A failure here is silent: opening the terminal reports it. */
const warmTerminal = () => void loadTerminal().catch(() => {});
const Terminal = lazyDialog(loadTerminal);

/** Opens the terminal from anywhere (the header button, the search palette's command). */
export function openTerminal() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

/**
 * The terminal's trigger: the `` ` `` key (when not typing in a field) or `openTerminal()`.
 * Renders nothing until first opened; the terminal itself is a separate chunk, so visitors
 * who never open it never download it. Once mounted it stays, so history survives a close.
 */
export function TerminalLauncher() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const show = () => {
      setMounted(true);
      setOpen(true);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '`' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      show();
    };
    window.addEventListener(OPEN_EVENT, show);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (!mounted) return null;
  return (
    <Suspense>
      <Terminal open={open} onClose={() => setOpen(false)} />
    </Suspense>
  );
}

/** The terminal half of the header's tools pill (`SiteHeader`); search is the other half. */
export function TerminalButton() {
  return (
    <button
      type="button"
      onClick={openTerminal}
      onPointerEnter={warmTerminal}
      onFocus={warmTerminal}
      aria-label="Open terminal"
      aria-haspopup="dialog"
      aria-keyshortcuts="`"
      className="group touch-target flex h-full items-center rounded-l-full pr-2 pl-2.5 text-[var(--muted-fg)] transition-colors hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
    >
      <TerminalIcon className="h-3.5 w-3.5" />
      <IconTooltip
        side="bottom"
        label="Open terminal"
        hint={<kbd className="rounded border border-current px-1 font-sans leading-none">`</kbd>}
      />
    </button>
  );
}
