import { SiteShell } from '@/components/SiteShell';
import { profile } from '@/lib/portfolio-data';
import { platformInitScript } from '@/lib/platform-init';
import { themeInitScript } from '@/lib/theme-init';
import { pageMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import './globals.css';

const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-hanken',
  display: 'swap',
  // Upright only. Italic appears in one closing quote per page, so the browser's synthesized
  // oblique covers it; shipping (and preloading) a second 35 KB face on every page does not pay.
  style: ['normal'],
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
          dangerouslySetInnerHTML={{ __html: themeInitScript + platformInitScript }}
        />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
