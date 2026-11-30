/**
 * Launch screens for HUB opened from the home screen. iPhone and iPad show a blank white
 * screen until the first page arrives unless the page lists a launch image whose media
 * query matches the device exactly, so there's one per screen size, light and dark.
 */

/** Screen sizes in CSS pixels, portrait, with their pixel ratio. */
export const SPLASH_SCREENS = [
  // iPhone
  { width: 440, height: 956, ratio: 3 },
  { width: 420, height: 912, ratio: 3 },
  { width: 402, height: 874, ratio: 3 },
  { width: 430, height: 932, ratio: 3 },
  { width: 393, height: 852, ratio: 3 },
  { width: 428, height: 926, ratio: 3 },
  { width: 390, height: 844, ratio: 3 },
  { width: 375, height: 812, ratio: 3 },
  { width: 414, height: 896, ratio: 3 },
  { width: 414, height: 896, ratio: 2 },
  { width: 375, height: 667, ratio: 2 },
  // iPad
  { width: 1032, height: 1376, ratio: 2 },
  { width: 1024, height: 1366, ratio: 2 },
  { width: 834, height: 1210, ratio: 2 },
  { width: 834, height: 1194, ratio: 2 },
  { width: 834, height: 1112, ratio: 2 },
  { width: 820, height: 1180, ratio: 2 },
  { width: 810, height: 1080, ratio: 2 },
  { width: 768, height: 1024, ratio: 2 },
  { width: 744, height: 1133, ratio: 2 },
] as const;

export const SPLASH_THEMES = {
  light: { background: "#fbfbfb", foreground: "#1c1c1e" },
  dark: { background: "#0a0a0a", foreground: "#fafafa" },
} as const;

export type SplashTheme = keyof typeof SPLASH_THEMES;

/** The image size in device pixels, if it's one of the screens above. */
export function splashSize(
  width: number,
  height: number,
): { width: number; height: number } | null {
  const known = SPLASH_SCREENS.some(
    (screen) => screen.width * screen.ratio === width && screen.height * screen.ratio === height,
  );
  return known ? { width, height } : null;
}

/** For `metadata.appleWebApp.startupImage`. */
export function startupImages(): { url: string; media: string }[] {
  return SPLASH_SCREENS.flatMap(({ width, height, ratio }) =>
    (Object.keys(SPLASH_THEMES) as SplashTheme[]).map((theme) => ({
      url: `/splash?w=${width * ratio}&h=${height * ratio}&theme=${theme}`,
      media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait) and (prefers-color-scheme: ${theme})`,
    })),
  );
}
