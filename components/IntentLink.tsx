'use client';

import Link from 'next/link';
import { useState, type ComponentProps } from 'react';

type IntentLinkProps = Omit<ComponentProps<typeof Link>, 'prefetch'> & {
  /**
   * Prefetch as soon as the link renders. For always-visible primary navigation (the mobile
   * dock), where touch screens have no hover and a tap would otherwise wait on the network.
   */
  eager?: boolean;
};

/**
 * Internal link that prefetches on intent (hover, focus, or touch) instead of when it
 * scrolls into view, so a page load doesn't download every route it links to.
 * Navigation stays client-side; a hovered or focused link is ready before the click.
 */
export function IntentLink({
  eager = false,
  onMouseEnter,
  onTouchStart,
  onFocus,
  ...props
}: IntentLinkProps) {
  const [intent, setIntent] = useState(false);

  if (eager) {
    return (
      <Link {...props} onMouseEnter={onMouseEnter} onTouchStart={onTouchStart} onFocus={onFocus} />
    );
  }

  return (
    <Link
      {...props}
      // `null` restores the default prefetch once the user shows intent (Next.js prefetching guide).
      prefetch={intent ? null : false}
      onMouseEnter={(event) => {
        setIntent(true);
        onMouseEnter?.(event);
      }}
      onTouchStart={(event) => {
        setIntent(true);
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        setIntent(true);
        onFocus?.(event);
      }}
    />
  );
}
