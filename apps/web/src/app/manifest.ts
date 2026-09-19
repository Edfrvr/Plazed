import type { MetadataRoute } from "next";

/**
 * Makes Plazed installable. Added to the home screen, it opens full screen as
 * its own app, without the browser's address bar (decision D12).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Plazed",
    short_name: "Plazed",
    description: "Order from the food spots you already love.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    // Android draws the opening screen from this and the 512px icon.
    background_color: "#D13A1F",
    theme_color: "#ffffff",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
