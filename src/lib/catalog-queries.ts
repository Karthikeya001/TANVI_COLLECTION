import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";
import { ensureSeeded } from "./ensure-seeded";
import { ALLOWED_STOREFRONT_SLOTS } from "./defaults";
import type { CollectionDTO, SareeDTO } from "./types";

const fetchCatalogFromDb = unstable_cache(
  async (): Promise<{
    collections: CollectionDTO[];
    sarees: SareeDTO[];
  }> => {
    await ensureSeeded();
    const [collections, sarees] = await Promise.all([
      prisma.collection.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: { _count: { select: { sarees: true } } },
      }),
      prisma.saree.findMany({
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        include: {
          collection: true,
          media: {
            where: { slot: { in: [...ALLOWED_STOREFRONT_SLOTS] } },
            orderBy: { sortOrder: "asc" },
          },
        },
      }),
    ]);

    return {
      collections: collections.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        sortOrder: c.sortOrder,
        _count: c._count,
      })),
      sarees: sarees.map((s) => {
        // Trim catalog payload to FRONT + BACK + VIDEO indicator + angleCount
        const front =
          s.media.find((m) => m.slot === "FRONT") ||
          s.media.find((m) => m.mediaType === "IMAGE");
        const back = s.media.find((m) => m.slot === "BACK");
        const video = s.media.find((m) => m.slot === "VIDEO");
        const imageCount = s.media.filter((m) => m.mediaType === "IMAGE").length;

        const trimmedMedia = [front, back, video]
          .filter((m): m is NonNullable<typeof m> => Boolean(m))
          .map((m) => ({
            id: m.id,
            sareeId: m.sareeId,
            slot: m.slot,
            mediaType: m.mediaType,
            url: m.url,
            label: m.label,
            sortOrder: m.sortOrder,
          }));

        return {
          id: s.id,
          slug: s.slug,
          sku: s.sku,
          title: s.title,
          collectionId: s.collectionId,
          collection: s.collection
            ? {
                id: s.collection.id,
                name: s.collection.name,
                slug: s.collection.slug,
                description: s.collection.description,
                sortOrder: s.collection.sortOrder,
              }
            : undefined,
          fabric: s.fabric,
          zariWork: s.zariWork,
          colorTone: s.colorTone,
          weightGrams: s.weightGrams,
          careInstructions: s.careInstructions,
          lengthMeters: s.lengthMeters,
          widthMeters: s.widthMeters,
          blouseMeters: s.blouseMeters,
          blouseNote: s.blouseNote,
          description: s.description,
          inStock: s.inStock,
          stockQty: s.stockQty,
          isFeatured: s.isFeatured,
          viewsCount: s.viewsCount,
          whatsappClicks: s.whatsappClicks,
          angleCount: imageCount,
          media: trimmedMedia,
          createdAt: s.createdAt.toISOString(),
        };
      }),
    };
  },
  ["tanvi-catalog-v1"],
  { revalidate: 60, tags: ["catalog"] }
);

export async function getCatalogData(): Promise<{
  collections: CollectionDTO[];
  sarees: SareeDTO[];
}> {
  return fetchCatalogFromDb();
}
