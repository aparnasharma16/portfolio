'use client';

import { lazy, Suspense, useEffect, useState } from 'react';

const OPEN_EVENT = 'portfolio:open-terminal';

const loadTerminal = () => import('@/components/Terminal');
const Terminal = lazy(loadTerminal);

/** Opens the terminal from anywhere (the search palette's "Open terminal" command). */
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
