'use client';

import { useState, type ComponentProps } from 'react';

/**
 * A plain `<img>` (props from `getImageProps`, see `CompanyLogo`) that drops out if it
 * fails to load, so the monogram rendered after it shows instead.
 */
export function LogoImage(props: ComponentProps<'img'>) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already optimised via getImageProps
    <img
      {...props}
      alt=""
      ref={(img) => {
        // An error before hydration is lost to `onError`. Setting `src` again on a
        // finished-but-empty image replays it (a working one just loads from cache).
        if (img?.complete && img.naturalWidth === 0) img.src = img.src;
      }}
      onError={() => setFailed(true)}
    />
  );
}
