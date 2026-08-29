import type { MetadataRoute } from "next";

/** Keeps authenticated/app areas out of search indexes. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/home",
          "/customers",
          "/orders",
          "/settings",
          "/measurements",
          "/feed",
          "/posts",
          "/u",
          "/role",
          "/onboarding",
          "/verify",
        ],
      },
    ],
    sitemap: process.env.NEXT_PUBLIC_APP_URL
      ? `${process.env.NEXT_PUBLIC_APP_URL}/sitemap.xml`
      : undefined,
  };
}
