import { ImageResponse } from "next/og";

import { BRAND_COLORS, MARK } from "@/platform/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const tile = 44;

/** Home-screen icon for iPad/iPhone: the same 2×2 tile mark as icon.svg. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexWrap: "wrap",
        alignContent: "center",
        justifyContent: "center",
        gap: Math.round(tile * MARK.gap),
        padding: 40,
        background: BRAND_COLORS.light.foreground,
      }}
    >
      {MARK.tileOpacity.map((opacity, index) => (
        <div
          key={index}
          style={{
            width: tile,
            height: tile,
            borderRadius: tile * MARK.tileRadius,
            background: BRAND_COLORS.dark.foreground,
            opacity,
          }}
        />
      ))}
    </div>,
    size,
  );
}
