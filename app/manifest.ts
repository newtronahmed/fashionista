import type { MetadataRoute } from "next";

/** Returns the installable Fashionista web app manifest. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fashionista",
    short_name: "Fashionista",
    description: "Simple customer, order, and payment management for designers.",
    start_url: "/feed",
    display: "standalone",
    background_color: "#161210",
    theme_color: "#161210",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
