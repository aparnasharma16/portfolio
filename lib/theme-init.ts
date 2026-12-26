/** localStorage key for a pinned theme (`light` or `dark`). No entry means "follow the OS". */
export const THEME_STORAGE_KEY = 'portfolio-theme';

/**
 * The browser's own bar (<meta name="theme-color">), one per scheme and in this order. Metas
 * can't read CSS variables, so the colours mirror `--background` in globals.css.
 */
export const themeColors = [
  { scheme: 'light', media: '(prefers-color-scheme: light)', color: '#ffffff' },
  { scheme: 'dark', media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
] as const;

/**
 * Runs before paint: applies a pinned theme by writing it into <meta name="color-scheme">,
 * which the CSS reads (see the `dark` variant in globals.css). Without a pinned theme, or
 * without JS, the meta stays `light dark` and the site follows the OS. A pinned theme also
 * picks its `theme-color` meta over the OS's (`applyThemeColor` in lib/theme.ts does the same).
 *
 * Hand-minified: the document carries this twice (the inline script and its copy in the
 * RSC payload). The meta is rendered just before the script, so it always exists here.
 */
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}"),m=document.querySelector('meta[name="color-scheme"]');if(m&&(t=="light"||t=="dark")){m.content=t;document.querySelectorAll('meta[name="theme-color"]').forEach(function(e,i){e.media=i==(t=="dark")?"all":"not all"})}}catch(e){}`;
