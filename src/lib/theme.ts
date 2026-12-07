/** Shared by the server shell (boot script) and the client toggle. */
export const THEME_KEY = "psq-theme";
/** Fired on window when the theme changes, so the nav re-reads its tone. */
export const THEME_EVENT = "psq-theme";

/**
 * Runs before first paint (inline in <head>) so a returning visitor who
 * chose light never sees a dark flash.
 */
export const themeBootScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light")document.documentElement.dataset.theme="light"}catch(e){}`;
