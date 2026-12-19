import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/ensure-seeded";
import { StoreShell } from "@/components/store/StoreShell";
import { SareeDetailClient } from "@/components/store/SareeDetailClient";
import { formatINR } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await ensureSeeded();
  const { slug } = await params;
  const saree = await prisma.saree.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
    include: { media: { orderBy: { sortOrder: "asc" } } },
  });

  if (!saree) {
    return { title: "Saree Not Found — Tanvi Collections" };
  }

  const frontImg =
    saree.media.find((m) => m.slot === "FRONT")?.url || saree.media[0]?.url;

  return {
    title: `${saree.title} (${formatINR(saree.price)}) — Tanvi Collections`,
    description: `${saree.fabric} • ${saree.lengthMeters}m Saree + ${saree.blouseMeters}m Blouse • ${saree.zariWork}`,
    openGraph: {
      title: `${saree.title} — ${formatINR(saree.price)}`,
      description: `${saree.fabric} • ${saree.lengthMeters}m + ${saree.blouseMeters}m Blouse. Inspect all angles and order in 1 click on WhatsApp.`,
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
      media: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!saree) {
    notFound();
  }

  const dto = {
    id: saree.id,
    slug: saree.slug,
    sku: saree.sku,
    title: saree.title,
    collectionId: saree.collectionId,
    collection: saree.collection
      ? {
          id: saree.collection.id,
          name: saree.collection.name,
          slug: saree.collection.slug,
          description: saree.collection.description,
          sortOrder: saree.collection.sortOrder,
        }
      : undefined,
    price: saree.price,
    originalPrice: saree.originalPrice,
    fabric: saree.fabric,
    zariWork: saree.zariWork,
    colorTone: saree.colorTone,
    weightGrams: saree.weightGrams,
    careInstructions: saree.careInstructions,
    lengthMeters: saree.lengthMeters,
    widthMeters: saree.widthMeters,
    blouseMeters: saree.blouseMeters,
    blouseNote: saree.blouseNote,
    description: saree.description,
    inStock: saree.inStock,
    isFeatured: saree.isFeatured,
    viewsCount: saree.viewsCount,
    whatsappClicks: saree.whatsappClicks,
    media: saree.media.map((m) => ({
      id: m.id,
      sareeId: m.sareeId,
      slot: m.slot,
      mediaType: m.mediaType,
      url: m.url,
      label: m.label,
      sortOrder: m.sortOrder,
    })),
    createdAt: saree.createdAt.toISOString(),
  };

  return (
    <StoreShell>
      <SareeDetailClient saree={dto} />
    </StoreShell>
  );
}
