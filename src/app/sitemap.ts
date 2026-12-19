import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/ensure-seeded";
import { getSiteOrigin } from "@/lib/defaults";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  const baseRoutes: MetadataRoute.Sitemap = [
    { url: `${origin}/`, changeFrequency: "daily", priority: 1 },
    { url: `${origin}/collections`, changeFrequency: "daily", priority: 0.9 },
    { url: `${origin}/qr`, changeFrequency: "monthly", priority: 0.6 },
  ];

  try {
    await ensureSeeded();
    const sarees = await prisma.saree.findMany({
      select: { slug: true, updatedAt: true },
    });

    return [
      ...baseRoutes,
      ...sarees.map((s) => ({
        url: `${origin}/saree/${s.slug}`,
        lastModified: s.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return baseRoutes;
  }
}
