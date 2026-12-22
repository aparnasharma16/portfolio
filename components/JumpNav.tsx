'use client';

import { usePrefersReducedMotion } from '@/lib/reduced-motion';
import { useEffect, useRef, useState } from 'react';

type JumpNavProps = {
  items: readonly { id: string; label: string }[];
};

/**
 * In-page shortcuts for long pages. It sticks under the site header and marks the section
 * being read (`aria-current`), so the reader always knows where they are and can jump on.
 * Scrolls sideways on small screens, keeping the current pill in view.
 */
export function JumpNav({ items }: JumpNavProps) {
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  // The current section is the last one whose top has passed the reading line just under
  // the sticky bars; above the first section, none is current.
  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    const update = () => {
      const line = 140;
      let current: string | null = null;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      }
      // At the very bottom the last section may never reach the line; it is current anyway.
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActive(atEnd && sections.length ? sections[sections.length - 1].id : current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [items]);

  // Keep the current pill visible in the sideways-scrolling row (scrolls the row only).
  useEffect(() => {
    const list = listRef.current;
    const pill = list?.querySelector<HTMLElement>('[aria-current]');
    const scroller = list?.parentElement;
    if (!pill || !scroller) return;
    const left = pill.offsetLeft - scroller.offsetLeft;
    if (
      left < scroller.scrollLeft ||
      left + pill.offsetWidth > scroller.scrollLeft + scroller.clientWidth
    ) {
      scroller.scrollTo({ left: left - 20, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }, [active, reduceMotion]);

  return (
    <nav
      aria-label="On this page"
      className="-mx-5 -my-1.5 [scrollbar-width:none] overflow-x-auto px-5 py-1.5 print:hidden [&::-webkit-scrollbar]:hidden"
    >
      <ul ref={listRef} className="flex w-max gap-1.5">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
              className="touch-target inline-flex h-8 items-center rounded-full border border-[var(--border)] bg-[var(--chip-bg)] px-3 text-small font-medium text-[var(--muted-fg)] elevation-button transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)] aria-[current]:border-[var(--border-strong)] aria-[current]:bg-[var(--secondary)] aria-[current]:text-[var(--foreground)]"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
