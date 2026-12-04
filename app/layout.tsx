import { SiteShell } from '@/components/SiteShell';
import { profile } from '@/lib/portfolio-data';
import { platformInitScript } from '@/lib/platform-init';
import { themeInitScript } from '@/lib/theme-init';
import { pageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

/**
 * Hanken Grotesk (SIL OFL 1.1), self-hosted: the Google Fonts latin subset with its weight
 * axis cut from 100–900 to 400–700, the only weights the site uses (35 KB → 22 KB).
 * Upright only; the one italic line per page (the closing quote) uses synthesized oblique.
 * To use a weight outside 400–700, regenerate the file with the full axis (fontTools
 * `varLib.instancer`) or the browser will clamp to the nearest weight.
 */
const hankenGrotesk = localFont({
  src: './fonts/HankenGrotesk-wght400-700.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-hanken',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  ...pageMetadata({
    title: `${profile.name} — ${profile.title}`,
    description: profile.metaDescription,
  }),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${hankenGrotesk.variable} h-full antialiased`}
    >
      <head>
        {/* Both schemes supported, so the browser themes the canvas before CSS loads.
            lib/theme.ts rewrites `content` to pin a scheme; CSS reads it from here. */}
        <meta name="color-scheme" content="light dark" suppressHydrationWarning />
        {/* Runs while the head parses, before first paint: applies a pinned theme to the
            meta above and tags the OS. A plain inline script, so no client component. */}
        <script
          id="document-init"
          dangerouslySetInnerHTML={{
            // One function scope, so the scripts' variables stay off `window`.
            __html: `(function(){${themeInitScript}${platformInitScript}})()`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
