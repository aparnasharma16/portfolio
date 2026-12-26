'use client';

import { useMiniMeHidden } from '@/lib/mini-me';
import { lazy, Suspense, useEffect, useState } from 'react';

/** If her code doesn't arrive (offline, or a deploy since the page opened), she just stays away. */
const MiniMe = lazy(() =>
  import('@/components/MiniMe')
    .then((module) => ({ default: module.MiniMe }))
    .catch(() => ({ default: () => null }))
);

/**
 * Brings in the mini avatar once the page has loaded and the browser is idle, so her code
 * never competes with the page itself. Visitors who sent her away don't download it at all.
 */
export function MiniMeLauncher() {
  const hidden = useMiniMeHidden();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let idle = 0;
    let timer = 0;
    const start = () => {
      // Safari has no requestIdleCallback: a short wait after load does the same job.
      if ('requestIdleCallback' in window) {
        idle = requestIdleCallback(() => setReady(true), { timeout: 2000 });
      } else {
        timer = globalThis.setTimeout(() => setReady(true), 300) as unknown as number;
      }
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (idle) cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, []);

  if (!ready || hidden) return null;
  return (
    <Suspense>
      <MiniMe />
    </Suspense>
  );
}
