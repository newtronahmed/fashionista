import type { MetadataRoute } from "next";

/** Returns the installable StitchDesk web app manifest. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StitchDesk",
    short_name: "StitchDesk",
    description: "Simple customer, order, and payment management for designers.",
    start_url: "/",
    display: "standalone",
    background_color: "#EEF0EA",
    theme_color: "#8F2D56",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml" },
      {
        src: "/icons/icon-maskable.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
