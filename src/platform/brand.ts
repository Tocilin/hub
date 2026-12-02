/**
 * The HUB mark and colors for places CSS can't reach: generated images (home-screen icon,
 * launch screens), the web app manifest and the browser's theme color. Keep them in step
 * with the background and foreground tokens in src/app/globals.css.
 */
export const BRAND_COLORS = {
  light: { background: "#fbfbfb", foreground: "#1c1c1e" },
  dark: { background: "#0a0a0a", foreground: "#fafafa" },
} as const;

/** The 2×2 tile mark: each tile's opacity, and its corner radius and gap as a share of its size. */
export const MARK = {
  tileOpacity: [1, 0.7, 0.7, 0.45],
  tileRadius: 0.32,
  gap: 0.28,
} as const;
