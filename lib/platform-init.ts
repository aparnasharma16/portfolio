/**
 * Runs before paint: tags Apple platforms with `data-os="mac"` so keyboard hints can
 * read ⌘K there and Ctrl K elsewhere (see the `mac:` / `not-mac:` variants in globals.css).
 * Hand-minified, like `themeInitScript`.
 */
export const platformInitScript = `try{var n=navigator,p=(n.userAgentData&&n.userAgentData.platform)||n.platform||"";if(/mac|iphone|ipad|ipod/i.test(p))document.documentElement.dataset.os="mac"}catch(e){}`;
