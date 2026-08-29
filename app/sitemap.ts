import type { MetadataRoute } from "next";

const PUBLIC_PATHS = [
  "",
  "/about",
  "/blog",
  "/contact",
  "/help",
  "/privacy",
  "/terms",
  "/track",
];

/** Public marketing pages only; authenticated areas are excluded via robots.txt. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return PUBLIC_PATHS.map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.6,
  }));
}
