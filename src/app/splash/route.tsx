import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

import { MARK } from "@/platform/brand";
import { SPLASH_THEMES, type SplashTheme, splashSize } from "@/platform/pwa/startup-images";

/** A launch screen: the HUB mark on the app background. Only known screen sizes. */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const size = splashSize(Number(params.get("w")), Number(params.get("h")));
  const theme = params.get("theme");
  if (!size || (theme !== "light" && theme !== "dark")) {
    return new Response("Not found", { status: 404 });
  }

  const colors = SPLASH_THEMES[theme as SplashTheme];
  // The mark is the same size in points on every screen: 64pt across.
  const scale = size.width >= 1500 ? 2 : 3;
  const tile = 28 * scale;
  const gap = Math.round(tile * MARK.gap);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: colors.background,
      }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", width: tile * 2 + gap, gap }}>
        {MARK.tileOpacity.map((opacity, index) => (
          <div
            key={index}
            style={{
              width: tile,
              height: tile,
              borderRadius: tile * MARK.tileRadius,
              background: colors.foreground,
              opacity,
            }}
          />
        ))}
      </div>
    </div>,
    { ...size, headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  );
}
