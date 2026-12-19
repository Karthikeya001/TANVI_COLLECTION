import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/ensure-seeded";
import { StoreShell } from "@/components/store/StoreShell";
import { SareeDetailClient } from "@/components/store/SareeDetailClient";
import { ALLOWED_STOREFRONT_SLOTS, getSiteOrigin } from "@/lib/defaults";
import type { SareeDTO } from "@/lib/types";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await ensureSeeded();
  const { slug } = await params;
  const saree = await prisma.saree.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: {
      media: {
        where: { slot: { in: [...ALLOWED_STOREFRONT_SLOTS] } },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!saree) {
    return { title: "Saree Not Found" };
  }

  const frontImg =
    saree.media.find((m) => m.slot === "FRONT")?.url || saree.media[0]?.url;

  return {
    title: saree.title,
    description: `${saree.fabric} • ${saree.lengthMeters}m Saree + ${saree.blouseMeters}m Blouse • ${saree.zariWork}`,
    openGraph: {
      title: `${saree.title} — Tanvi Collections`,
      description: `${saree.fabric} • ${saree.lengthMeters}m + ${saree.blouseMeters}m Blouse. Inspect all studio angles and ask price on WhatsApp.`,
      images: frontImg ? [{ url: frontImg }] : undefined,
    },
  };
}

export default async function SareeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;
  const saree = await prisma.saree.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: {
      collection: true,
      media: {
        where: { slot: { in: [...ALLOWED_STOREFRONT_SLOTS] } },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!saree) {
    notFound();
  }

  const [allSiblings, sameCollection] = await Promise.all([
    prisma.saree.findMany({
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      select: { id: true, slug: true, title: true },
    }),
    prisma.saree.findMany({
      where: {
        id: { not: saree.id },
        collectionId: saree.collectionId,
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 6,
      include: {
        collection: true,
        media: {
          where: { slot: { in: [...ALLOWED_STOREFRONT_SLOTS] } },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
  ]);

  let relatedRaw = sameCollection;
  if (relatedRaw.length < 3) {
    const excludeIds = [saree.id, ...relatedRaw.map((r) => r.id)];
    const fallback = await prisma.saree.findMany({
      where: { id: { notIn: excludeIds } },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 6 - relatedRaw.length,
      include: {
        collection: true,
        media: {
          where: { slot: { in: [...ALLOWED_STOREFRONT_SLOTS] } },
          orderBy: { sortOrder: "asc" },
        },
      },
    });
    relatedRaw = [...relatedRaw, ...fallback];
  }

  const currentIdx = allSiblings.findIndex((s) => s.id === saree.id);
  const prevSaree =
    allSiblings.length > 1 && currentIdx >= 0
      ? allSiblings[(currentIdx - 1 + allSiblings.length) % allSiblings.length]
      : null;
  const nextSaree =
    allSiblings.length > 1 && currentIdx >= 0
      ? allSiblings[(currentIdx + 1) % allSiblings.length]
      : null;

  const origin = getSiteOrigin();
  const imageUrls = saree.media
    .filter((m) => m.mediaType === "IMAGE")
    .map((m) => (m.url.startsWith("http") ? m.url : `${origin}${m.url}`));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: saree.title,
    description: saree.description || `${saree.fabric} saree with ${saree.zariWork}`,
    sku: saree.sku,
    material: saree.fabric,
    color: saree.colorTone || undefined,
    brand: {
      "@type": "Brand",
      name: "Tanvi Collections",
    },
    image: imageUrls,
    url: `${origin}/saree/${saree.slug}`,
  };

  const toDto = (s: typeof saree): SareeDTO => ({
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
    angleCount: s.media.filter((m) => m.mediaType === "IMAGE").length,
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
  });

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SareeDetailClient
        saree={toDto(saree)}
        relatedSarees={relatedRaw.map((r) => toDto(r))}
        prevSaree={prevSaree ? { slug: prevSaree.slug, title: prevSaree.title } : null}
        nextSaree={nextSaree ? { slug: nextSaree.slug, title: nextSaree.title } : null}
      />
    </StoreShell>
  );
}
