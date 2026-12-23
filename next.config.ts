import { profile } from './lib/portfolio-data';
import type { NextConfig } from 'next';

/**
 * Files in /public keep stable names (no content hash), so they can't be `immutable`.
 * Logos rarely change and get a long cache; the photo and resume PDF get a day, then the
 * browser revalidates (a cheap 304 when unchanged). Rename a logo file if you replace it.
 */
const longCache = 'public, max-age=2592000, stale-while-revalidate=86400';
const dailyRevalidate = 'public, max-age=86400, must-revalidate';

const nextConfig: NextConfig = {
  // Drop the `X-Powered-By: Next.js` header from every response: bytes on each request, no use.
  poweredByHeader: false,
  // Every route is static. With Cache Components and cached navigations, the client router
  // seeds its segment cache from the first page's HTML, so the first prefetch doesn't
  // re-download the root layout, and returning to a visited page needs no request.
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    cachedNavigations: true,
    // Merge the shared framework chunks into one file: fewer requests on every cold load.
    // They load on every route anyway, so nothing extra is downloaded.
    turbopackChunking: { minChunkSize: 200000, maxMergeChunkSize: 400000, maxChunkSize: 1200000 },
  },
  // All images (photo, company logos) are served from /public, so no remote image hosts are needed.
  images: {
    formats: ['image/avif', 'image/webp'],
    // Images render at 32, 44, and 56 CSS px. These widths cover 1x, 2x, and 3x screens for
    // each without jumping to a much larger file (for example 144 for 44px at 3x, not 256).
    imageSizes: [32, 48, 64, 96, 128, 144, 192, 256, 384],
  },
  async headers() {
    return [
      { source: '/logos/:file*', headers: [{ key: 'Cache-Control', value: longCache }] },
      { source: profile.avatarPath, headers: [{ key: 'Cache-Control', value: dailyRevalidate }] },
      {
        source: profile.resumePdfPath,
        headers: [{ key: 'Cache-Control', value: dailyRevalidate }],
      },
      {
        source: profile.resumePreview.src,
        headers: [{ key: 'Cache-Control', value: dailyRevalidate }],
      },
      { source: '/favicon.ico', headers: [{ key: 'Cache-Control', value: dailyRevalidate }] },
    ];
  },
};

export default nextConfig;
