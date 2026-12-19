import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { slugify } from "@/lib/store";
import { ensureSeeded } from "@/lib/ensure-seeded";

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const sp = req.nextUrl.searchParams;
  const collectionSlug = sp.get("collection")?.trim();
  const q = sp.get("q")?.trim();
  const inStockOnly = sp.get("inStock") === "1";
  const hasMotion = sp.get("motion") === "1";
  const sort = sp.get("sort") || "newest";

  const where: Record<string, unknown> = {};
  if (collectionSlug && collectionSlug !== "all") {
    where.collection = { slug: collectionSlug };
  }
  if (inStockOnly) {
    where.inStock = true;
  }
  if (hasMotion) {
    where.media = {
      some: {
        slot: { in: ["VIDEO", "SPIN_GIF"] },
      },
    };
  }
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { fabric: { contains: q } },
      { zariWork: { contains: q } },
      { colorTone: { contains: q } },
      { sku: { contains: q } },
      { description: { contains: q } },
    ];
  }

  const orderBy =
    sort === "price_asc"
      ? [{ price: "asc" as const }]
      : sort === "price_desc"
      ? [{ price: "desc" as const }]
      : sort === "popular"
      ? [{ viewsCount: "desc" as const }, { createdAt: "desc" as const }]
      : [{ isFeatured: "desc" as const }, { createdAt: "desc" as const }];

  const sarees = await prisma.saree.findMany({
    where,
    orderBy,
    include: {
      collection: true,
      media: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return NextResponse.json({ sarees });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const collectionId = typeof body.collectionId === "string" ? body.collectionId.trim() : "";
  const price = Number(body.price);

  if (!title || !collectionId || !Number.isFinite(price) || price <= 0) {
    return NextResponse.json(
      { error: "Title, collection, and a valid price are required" },
      { status: 400 }
    );
  }

  const baseSlug = slugify(title) || `saree-${Date.now()}`;
  const existingSlug = await prisma.saree.findUnique({ where: { slug: baseSlug } });
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const sku =
    typeof body.sku === "string" && body.sku.trim()
      ? body.sku.trim().toUpperCase()
      : `TC-${Math.floor(100 + Math.random() * 900)}-${Date.now().toString().slice(-3)}`;

  const mediaInputs: Array<{
    slot: string;
    mediaType: string;
    url: string;
    label?: string;
    sortOrder?: number;
  }> = Array.isArray(body.media) ? body.media : [];

  const created = await prisma.saree.create({
    data: {
      slug,
      sku,
      title,
      collectionId,
      price: Math.round(price),
      originalPrice: body.originalPrice ? Math.round(Number(body.originalPrice)) : null,
      fabric: String(body.fabric || "Pure Soft Silk").trim(),
      zariWork: String(body.zariWork || "Handwoven Zari Border").trim(),
      colorTone: String(body.colorTone || "").trim(),
      weightGrams: Number(body.weightGrams) || 620,
      careInstructions: String(body.careInstructions || "Dry Clean Only").trim(),
      lengthMeters: String(body.lengthMeters || "5.5").trim(),
      widthMeters: String(body.widthMeters || "1.1").trim(),
      blouseMeters: String(body.blouseMeters || "0.85").trim(),
      blouseNote: String(body.blouseNote || "Unstitched matching blouse piece included").trim(),
      description: String(body.description || "").trim(),
      inStock: body.inStock !== false,
      isFeatured: Boolean(body.isFeatured),
      media: {
        create: mediaInputs
          .filter((m) => m && typeof m.url === "string" && m.url.trim())
          .map((m, idx) => ({
            slot: String(m.slot || "FRONT"),
            mediaType: String(m.mediaType || (m.slot === "VIDEO" ? "VIDEO" : "IMAGE")),
            url: m.url.trim(),
            label: String(m.label || m.slot || "View"),
            sortOrder: typeof m.sortOrder === "number" ? m.sortOrder : idx + 1,
          })),
      },
    },
    include: {
      collection: true,
      media: { orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json({ saree: created }, { status: 201 });
}
