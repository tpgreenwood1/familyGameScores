/** The looks are in globals.css, one [data-theme] block each. `bar` colours the phone's status bar. */
export const THEMES = [
  { id: "space", name: "Space race", bar: "#1A1458" },
  { id: "sky", name: "Sky world", bar: "#4CC4FF" },
  { id: "show", name: "Game show", bar: "#4B1FB5" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];
export const DEFAULT_THEME = THEMES[0];

const KEY = "theme";

/** Runs in the page head, before anything is drawn, so the default never flashes up first. */
export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(${JSON.stringify(THEMES.map((t) => t.id))}.includes(t))document.documentElement.dataset.theme=t}catch{}`;

export const currentTheme = () => document.documentElement.dataset.theme as ThemeId;

export function colourStatusBar() {
  const { bar } = THEMES.find((t) => t.id === currentTheme()) ?? DEFAULT_THEME;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bar);
}

export function setTheme(id: ThemeId) {
  document.documentElement.dataset.theme = id;
  colourStatusBar();
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Storage is blocked, so the choice lasts until the app is closed.
  }
}
