import type { MetadataRoute } from "next";
import { getSiteOrigin } from "@/lib/defaults";

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/cart", "/api"],
      },
    ],
    sitemap: `${origin}/sitemap.xml`,
  };
}
