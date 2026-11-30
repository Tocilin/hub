import type { MetadataRoute } from "next";

/** Makes HUB installable: added to a home screen, it opens as its own app, without browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HUB",
    short_name: "HUB",
    description: "Private personal app launcher.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
