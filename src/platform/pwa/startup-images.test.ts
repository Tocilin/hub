import { describe, expect, it } from "vitest";

import { splashSize, startupImages } from "./startup-images";

describe("startup images", () => {
  it("lists a light and a dark launch screen per device", () => {
    const images = startupImages();
    expect(images).toContainEqual({
      url: "/splash?w=1320&h=2868&theme=dark",
      media:
        "(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait) and (prefers-color-scheme: dark)",
    });
    expect(new Set(images.map((image) => image.media)).size).toBe(images.length);
  });

  it("only draws known screen sizes", () => {
    expect(splashSize(1320, 2868)).toEqual({ width: 1320, height: 2868 });
    expect(splashSize(5000, 5000)).toBeNull();
  });
});
