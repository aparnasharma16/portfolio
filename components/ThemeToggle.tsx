'use client';

import { IconTooltip } from '@/components/IconTooltip';
import { MoonIcon, SunIcon } from '@/components/icons';
import { toggleTheme, useThemeSync } from '@/lib/theme';

/**
 * Light/dark switch. Both states are in the markup and CSS (`dark:`) shows the right one,
 * so the icon and its label are correct from the first paint, with or without JS.
 */
export function ThemeToggle() {
  useThemeSync();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="group touch-target flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--chip-bg)] text-[var(--muted-fg)] elevation-button transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
    >
      <span className="dark:hidden">
        <MoonIcon className="h-3.5 w-3.5" />
        <span className="sr-only">Switch to dark theme</span>
      </span>
      <span className="hidden dark:inline">
        <SunIcon className="h-3.5 w-3.5" />
        <span className="sr-only">Switch to light theme</span>
      </span>
      <IconTooltip
        side="bottom"
        align="end"
        label={
          <>
            <span className="dark:hidden">Dark theme</span>
            <span className="hidden dark:inline">Light theme</span>
          </>
        }
      />
    </button>
  );
}
