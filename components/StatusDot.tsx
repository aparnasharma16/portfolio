import type { ReactNode } from 'react';

type StatusDotProps = {
  /** Size classes, e.g. `h-3 w-3`. */
  className: string;
};

/** Single source for the green "active / available" indicator used across the site. */
export function StatusDot({ className }: StatusDotProps) {
  return (
    <span className={`relative inline-flex shrink-0 ${className}`} aria-hidden>
      <span className="relative inline-flex h-full w-full rounded-full bg-[var(--status)]" />
    </span>
  );
}

/** Pill badge ("Current", "Working", …) built on the same status color. */
export function StatusBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-bg)] px-2 py-0.5 text-caption font-medium text-[var(--status-fg)]">
      <StatusDot className="h-1.5 w-1.5" />
      {children}
    </span>
  );
}
