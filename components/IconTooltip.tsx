'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Triggers on the page right now; one shared `Esc` listener serves all of them. */
const triggers = new Set<HTMLElement>();

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  for (const trigger of triggers) {
    if (trigger.matches(':hover, :focus-visible')) trigger.dataset.tooltipDismissed = '';
  }
}

/*
 * Behaviour, all in CSS:
 * - Opens after a short delay, so sweeping the pointer along a row of icons doesn't flash
 *   every label; closes at once.
 * - `group-hover` only applies on devices that can hover (Tailwind v4), so a tap on a
 *   phone never leaves a label stuck open.
 * - Keyboard: shows on `:focus-visible` only, so a mouse click doesn't pin it.
 * - Slides a few pixels toward the trigger as it fades in; reduced motion gets the fade only.
 */
const bubble =
  'pointer-events-none absolute z-50 inline-flex items-center gap-1.5 rounded-md bg-[var(--foreground)] px-2 py-1 text-caption font-medium whitespace-nowrap text-[var(--background)] opacity-0 elevation-popover transition-[opacity,translate] delay-0 duration-150 ease-out group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-150 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-data-[tooltip-dismissed]:pointer-events-none group-data-[tooltip-dismissed]:opacity-0! motion-reduce:translate-y-0! before:absolute before:inset-x-0 before:h-2.5 print:hidden';

/** `top` for controls in the page; `bottom` for controls near the top edge (the header). */
const sides = {
  top: { bubble: 'bottom-[calc(100%+8px)] translate-y-1 before:top-full', arrow: '-bottom-[3px]' },
  bottom: { bubble: 'top-[calc(100%+8px)] -translate-y-1 before:bottom-full', arrow: '-top-[3px]' },
} as const;

/** `start` / `end` line the label up with one edge of the trigger, for triggers near the
 *  sides of the page where a centred label would be clipped. */
const alignments = {
  center: { bubble: 'left-1/2 -translate-x-1/2', arrow: 'left-1/2 -translate-x-1/2' },
  start: { bubble: 'left-0', arrow: 'left-3' },
  end: { bubble: 'right-0', arrow: 'right-3' },
  /** `center` on phones, `end` from `sm` up, for a row that moves to the right edge there. */
  endFromSm: {
    bubble: 'left-1/2 -translate-x-1/2 sm:right-0 sm:left-auto sm:translate-x-0',
    arrow: 'left-1/2 -translate-x-1/2 sm:right-3 sm:left-auto sm:translate-x-0',
  },
} as const;

/**
 * Hover/focus label for icon-only controls (social links, copy email, header controls).
 * Place it inside a `group` trigger that already has an accessible name (`aria-label` or
 * `sr-only` text), so it stays decorative for assistive tech. It meets WCAG 1.4.13: `Esc`
 * hides it while the pointer or focus stays on the trigger, and the pointer can move onto
 * it (a bridge spans the gap) without it vanishing.
 */
export function IconTooltip({
  label,
  hint,
  side = 'top',
  align = 'center',
}: {
  label: ReactNode;
  /** Optional muted second part, e.g. a handle ("@name") or a shortcut. */
  hint?: ReactNode;
  side?: keyof typeof sides;
  align?: keyof typeof alignments;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const trigger = ref.current?.parentElement;
    if (!trigger) return;
    const reset = () => delete trigger.dataset.tooltipDismissed;
    if (triggers.size === 0) document.addEventListener('keydown', onKeyDown);
    triggers.add(trigger);
    trigger.addEventListener('pointerleave', reset);
    trigger.addEventListener('focusout', reset);
    return () => {
      triggers.delete(trigger);
      if (triggers.size === 0) document.removeEventListener('keydown', onKeyDown);
      trigger.removeEventListener('pointerleave', reset);
      trigger.removeEventListener('focusout', reset);
    };
  }, []);

  return (
    <span
      ref={ref}
      className={`${bubble} ${sides[side].bubble} ${alignments[align].bubble}`}
      aria-hidden
    >
      <span>{label}</span>
      {hint ? <span className="font-normal opacity-60">{hint}</span> : null}
      <span
        className={`absolute h-1.5 w-1.5 rotate-45 rounded-[1px] bg-[var(--foreground)] ${sides[side].arrow} ${alignments[align].arrow}`}
      />
    </span>
  );
}
