/** localStorage key for a pinned theme (`light` or `dark`). No entry means "follow the OS". */
export const THEME_STORAGE_KEY = 'portfolio-theme';

/**
 * Runs before paint: applies a pinned theme by writing it into <meta name="color-scheme">,
 * which the CSS reads (see the `dark` variant in globals.css). Without a pinned theme, or
 * without JS, the meta stays `light dark` and the site follows the OS.
 *
 * Hand-minified: the document carries this twice (the inline script and its copy in the
 * RSC payload). The meta is rendered just before the script, so it always exists here.
 */
export const themeInitScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}"),m=document.querySelector('meta[name="color-scheme"]');if(m&&(t=="light"||t=="dark"))m.content=t}catch(e){}`;
