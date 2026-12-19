import { prisma } from "./prisma";
import { ensureSeeded } from "./ensure-seeded";
import type { CollectionDTO, SareeDTO } from "./types";

export async function getCatalogData(): Promise<{
  collections: CollectionDTO[];
  sarees: SareeDTO[];
}> {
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
        media: { orderBy: { sortOrder: "asc" } },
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
    sarees: sarees.map((s) => ({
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
      price: s.price,
      originalPrice: s.originalPrice,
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
      isFeatured: s.isFeatured,
      viewsCount: s.viewsCount,
      whatsappClicks: s.whatsappClicks,
      media: s.media.map((m) => ({
        id: m.id,
        sareeId: m.sareeId,
        slot: m.slot,
        mediaType: m.mediaType,
        url: m.url,
        label: m.label,
        sortOrder: m.sortOrder,
      })),
      createdAt: s.createdAt.toISOString(),
    })),
  };
}
