import type { MetadataRoute } from "next";

/** Lets Android and Chrome show the Plazed icon when the site is added to the home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Plazed",
    short_name: "Plazed",
    description: "Order from the food spots you already love.",
    start_url: "/",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
