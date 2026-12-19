import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  let body: { ids?: unknown; savedIds?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const cartIds = Array.isArray(body.ids)
    ? body.ids
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .map((x) => x.trim().slice(0, 64))
        .slice(0, 50)
    : [];

  const savedIds = Array.isArray(body.savedIds)
    ? body.savedIds
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .map((x) => x.trim().slice(0, 64))
        .slice(0, 100)
    : [];

  const allIds = [...new Set([...cartIds, ...savedIds])];
  if (allIds.length === 0) {
    return NextResponse.json({
      sarees: [],
      removedCartIds: [],
      validSavedIds: [],
    });
  }

  const dbSarees = await prisma.saree.findMany({
    where: { id: { in: allIds } },
    select: {
      id: true,
      slug: true,
      sku: true,
      title: true,
      fabric: true,
      lengthMeters: true,
      widthMeters: true,
      blouseMeters: true,
      inStock: true,
      stockQty: true,
      media: {
        where: { slot: { in: ["FRONT", "BACK", "PALLU", "PLEATS", "STAND"] } },
        orderBy: { sortOrder: "asc" },
        select: { slot: true, url: true },
      },
    },
  });

  const foundSet = new Set(dbSarees.map((s) => s.id));
  const cartIdSet = new Set(cartIds);

  const sarees = dbSarees
    .filter((s) => cartIdSet.has(s.id))
    .map((s) => ({
      sareeId: s.id,
      slug: s.slug,
      sku: s.sku,
      title: s.title,
      fabric: s.fabric,
      lengthMeters: s.lengthMeters,
      widthMeters: s.widthMeters,
      blouseMeters: s.blouseMeters,
      inStock: s.inStock && s.stockQty > 0,
      stockQty: s.stockQty,
      imageUrl:
        s.media.find((m) => m.slot === "FRONT")?.url ||
        s.media[0]?.url ||
        "/images/tanvi-logo.webp",
    }));

  return NextResponse.json({
    sarees,
    removedCartIds: cartIds.filter((id) => !foundSet.has(id)),
    validSavedIds: savedIds.filter((id) => foundSet.has(id)),
  });
}
