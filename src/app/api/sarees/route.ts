import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { slugify } from "@/lib/store";
import { ensureSeeded } from "@/lib/ensure-seeded";
import { ALLOWED_STOREFRONT_SLOTS } from "@/lib/defaults";
import { revalidateStorefront } from "@/lib/revalidate-store";

const ALLOWED_SET = new Set<string>(ALLOWED_STOREFRONT_SLOTS);

function parsePositiveFloat(val: unknown, fallback: number): number | null {
  if (val === undefined || val === null || val === "") return fallback;
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0 || num > 30) return null;
  return Number(num.toFixed(2));
}

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const sp = req.nextUrl.searchParams;
  const collectionSlug = sp.get("collection")?.trim();
  const q = sp.get("q")?.trim();
  const inStockOnly = sp.get("inStock") === "1";
  const hasVideo = sp.get("video") === "1";
  const sort = sp.get("sort") || "featured";

  const where: Record<string, unknown> = {};
  if (collectionSlug && collectionSlug !== "all") {
    where.collection = { slug: collectionSlug };
  }
  if (inStockOnly) {
    where.inStock = true;
    where.stockQty = { gt: 0 };
  }
  if (hasVideo) {
    where.media = {
      some: {
        slot: "VIDEO",
      },
    };
  }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { fabric: { contains: q, mode: "insensitive" } },
      { zariWork: { contains: q, mode: "insensitive" } },
      { colorTone: { contains: q, mode: "insensitive" } },
      { sku: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const orderBy =
    sort === "popular"
      ? [{ viewsCount: "desc" as const }, { createdAt: "desc" as const }]
      : sort === "newest"
      ? [{ createdAt: "desc" as const }]
      : [{ isFeatured: "desc" as const }, { createdAt: "desc" as const }];

  const sarees = await prisma.saree.findMany({
    where,
    orderBy,
    include: {
      collection: true,
      media: {
        where: { slot: { in: [...ALLOWED_STOREFRONT_SLOTS] } },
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

  if (!title || !collectionId) {
    return NextResponse.json(
      { error: "Saree title and collection are required." },
      { status: 400 }
    );
  }

  const lengthMeters = parsePositiveFloat(body.lengthMeters, 5.5);
  const widthMeters = parsePositiveFloat(body.widthMeters, 1.1);
  const blouseMeters = parsePositiveFloat(body.blouseMeters, 0.85);

  if (lengthMeters === null || widthMeters === null || blouseMeters === null) {
    return NextResponse.json(
      { error: "Measurements (Length, Width, Blouse) must be valid positive numbers in meters." },
      { status: 400 }
    );
  }

  const weightGramsRaw = body.weightGrams === undefined ? 620 : Number(body.weightGrams);
  if (!Number.isFinite(weightGramsRaw) || weightGramsRaw <= 0 || weightGramsRaw > 5000) {
    return NextResponse.json(
      { error: "Weight must be a positive number of grams." },
      { status: 400 }
    );
  }

  const stockQtyRaw = body.stockQty === undefined ? 1 : Number(body.stockQty);
  if (!Number.isInteger(stockQtyRaw) || stockQtyRaw < 0 || stockQtyRaw > 999) {
    return NextResponse.json(
      { error: "Stock quantity must be a whole number (0 or higher)." },
      { status: 400 }
    );
  }

  const baseSlug = slugify(title) || `saree-${Date.now()}`;
  const existingSlug = await prisma.saree.findUnique({ where: { slug: baseSlug } });
  const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const sku =
    typeof body.sku === "string" && body.sku.trim()
      ? body.sku.trim().toUpperCase().slice(0, 32)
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
      title: title.slice(0, 160),
      collectionId,
      fabric: String(body.fabric || "Pure Soft Silk").trim().slice(0, 120),
      zariWork: String(body.zariWork || "Handwoven Zari Border").trim().slice(0, 180),
      colorTone: String(body.colorTone || "").trim().slice(0, 100),
      weightGrams: Math.round(weightGramsRaw),
      careInstructions: String(body.careInstructions || "Dry Clean Only").trim().slice(0, 140),
      lengthMeters,
      widthMeters,
      blouseMeters,
      blouseNote: String(body.blouseNote || "Unstitched matching blouse piece included").trim().slice(0, 200),
      description: String(body.description || "").trim().slice(0, 2000),
      inStock: stockQtyRaw === 0 ? false : body.inStock !== false,
      stockQty: stockQtyRaw,
      isFeatured: Boolean(body.isFeatured),
      media: {
        create: mediaInputs
          .filter(
            (m) =>
              m &&
              typeof m.url === "string" &&
              m.url.trim() &&
              ALLOWED_SET.has(String(m.slot || "FRONT"))
          )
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

  revalidateStorefront(created.slug);
  return NextResponse.json({ saree: created }, { status: 201 });
}
