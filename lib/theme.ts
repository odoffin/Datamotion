/** The desk theme: light or dark. Only the desk changes; the paper stays paper. */
export type Theme = "light" | "dark";

export const THEME_KEY = "datapen.theme";

/**
 * Runs in <head> before first paint: a saved choice wins, otherwise the
 * system's dark preference. Plain text, no HTML; React writes it as is.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;
