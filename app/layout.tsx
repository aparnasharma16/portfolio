import { SiteShell } from '@/components/SiteShell';
import { profile } from '@/lib/portfolio-data';
import { platformInitScript } from '@/lib/platform-init';
import { themeColors, themeInitScript } from '@/lib/theme-init';
import { pageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

/**
 * Hanken Grotesk (SIL OFL 1.1), self-hosted and trimmed to what the site renders (35 KB → 14 KB):
 * - Weight axis cut from 100–900 to 400–700, the only weights used. Upright only; the one
 *   italic line per page (the closing quote) uses synthesized oblique.
 * - Characters: printable ASCII, no-break space, © ® ° · × – — ‘ ’ “ ” • … ™. Anything else
 *   (accented letters, other symbols) renders in the fallback font, so add it here first.
 * - OpenType features: kern and liga only (the fi/fl/ff ligatures are visible in body text).
 *   No hinting (the source has none), no STAT table.
 * To regenerate with fontTools (`pip install fonttools brotli`), starting from the Google Fonts
 * latin woff2 of Hanken Grotesk (the variable 100–900 file, decompressed to src.ttf):
 *   fonttools varLib.instancer src.ttf wght=400:700 -o r.ttf
 *   pyftsubset r.ttf --unicodes="U+0020-007E,U+00A0,U+00A9,U+00AE,U+00B0,U+00B7,U+00D7,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+2122" --layout-features=kern,liga --no-hinting --drop-tables+=STAT --flavor=woff2 --output-file=HankenGrotesk-basic-wght400-700.woff2
 */
const hankenGrotesk = localFont({
  src: './fonts/HankenGrotesk-basic-wght400-700.woff2',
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
        {themeColors.map(({ scheme, media, color }) => (
          <meta
            key={scheme}
            name="theme-color"
            media={media}
            content={color}
            suppressHydrationWarning
          />
        ))}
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
