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

/** Space kept between a label and the sides of the screen. */
const EDGE = 8;

/** Slides an open label sideways, just enough to stay on screen; its arrow stays put. */
function keepOnScreen(bubble: HTMLElement) {
  bubble.style.setProperty('--nudge', '0px');
  const { left, right, width } = bubble.getBoundingClientRect();
  if (!width) return;
  const overflow = right + EDGE - document.documentElement.clientWidth;
  // The left edge wins: a label wider than the screen should at least start on it.
  const nudge = Math.max(EDGE - left, Math.min(0, -overflow));
  if (nudge) bubble.style.setProperty('--nudge', `${nudge}px`);
}

/*
 * Behaviour, all in CSS:
 * - `display: none` until shown: an invisible label would still widen the page and make it
 *   scroll sideways. Script only nudges an open one away from the screen's edges.
 * - Opens after a short delay, so sweeping the pointer along a row of icons doesn't flash
 *   every label; closes at once.
 * - `group-hover` only applies on devices that can hover (Tailwind v4), so a tap on a
 *   phone never leaves a label stuck open.
 * - Keyboard: shows on `:focus-visible` only, so a mouse click doesn't pin it.
 * - Slides a few pixels toward the trigger as it fades in; reduced motion gets the fade only.
 */
const bubble =
  'pointer-events-none absolute z-50 hidden [transform:translateX(var(--nudge,0px))] items-center gap-1.5 rounded-md bg-[var(--foreground)] px-2 py-1 text-caption font-medium whitespace-nowrap text-[var(--background)] elevation-popover transition-[opacity,translate] delay-0 duration-150 ease-out group-hover:pointer-events-auto group-hover:inline-flex group-hover:delay-150 group-focus-visible:inline-flex group-data-[tooltip-dismissed]:hidden! starting:opacity-0 before:absolute before:inset-x-0 before:h-2.5 print:hidden';

/** `top` for controls in the page; `bottom` for controls near the top edge (the header). */
const sides = {
  top: {
    bubble: 'bottom-[calc(100%+8px)] motion-safe:starting:translate-y-1 before:top-full',
    arrow: '-bottom-[3px]',
  },
  bottom: {
    bubble: 'top-[calc(100%+8px)] motion-safe:starting:-translate-y-1 before:bottom-full',
    arrow: '-top-[3px]',
  },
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
    const bubble = ref.current;
    const trigger = bubble?.parentElement;
    if (!bubble || !trigger) return;
    const place = () => keepOnScreen(bubble);
    const reset = () => delete trigger.dataset.tooltipDismissed;
    if (triggers.size === 0) document.addEventListener('keydown', onKeyDown);
    triggers.add(trigger);
    trigger.addEventListener('pointerenter', place);
    trigger.addEventListener('focusin', place);
    trigger.addEventListener('pointerleave', reset);
    trigger.addEventListener('focusout', reset);
    return () => {
      triggers.delete(trigger);
      if (triggers.size === 0) document.removeEventListener('keydown', onKeyDown);
      trigger.removeEventListener('pointerenter', place);
      trigger.removeEventListener('focusin', place);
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
        className={`absolute mr-[var(--nudge,0px)] ml-[calc(-1*var(--nudge,0px))] h-1.5 w-1.5 rotate-45 rounded-[1px] bg-[var(--foreground)] ${sides[side].arrow} ${alignments[align].arrow}`}
      />
    </span>
  );
}
