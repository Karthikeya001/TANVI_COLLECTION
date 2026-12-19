import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { ALLOWED_STOREFRONT_SLOTS } from "@/lib/defaults";
import { revalidateStorefront } from "@/lib/revalidate-store";

const ALLOWED_SET = new Set<string>(ALLOWED_STOREFRONT_SLOTS);

function parseOptionalPositiveFloat(val: unknown): number | null {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0 || num > 30) return null;
  return Number(num.toFixed(2));
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const saree = await prisma.saree.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
    },
    include: {
      collection: true,
      media: {
        where: { slot: { in: [...ALLOWED_STOREFRONT_SLOTS] } },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!saree) {
    return NextResponse.json({ error: "Saree not found" }, { status: 404 });
  }

  return NextResponse.json({ saree });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();

  const existing = await prisma.saree.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Saree not found" }, { status: 404 });
  }

  const updateData: Record<string, unknown> = {};
  const stringFields = [
    "title",
    "sku",
    "collectionId",
    "fabric",
    "zariWork",
    "colorTone",
    "careInstructions",
    "blouseNote",
    "description",
  ];

  for (const field of stringFields) {
    if (typeof body[field] === "string") {
      updateData[field] = body[field].trim();
    }
  }

  if (body.lengthMeters !== undefined) {
    const parsed = parseOptionalPositiveFloat(body.lengthMeters);
    if (parsed === null) {
      return NextResponse.json(
        { error: "Saree length must be a positive number in meters." },
        { status: 400 }
      );
    }
    updateData.lengthMeters = parsed;
  }

  if (body.widthMeters !== undefined) {
    const parsed = parseOptionalPositiveFloat(body.widthMeters);
    if (parsed === null) {
      return NextResponse.json(
        { error: "Saree width must be a positive number in meters." },
        { status: 400 }
      );
    }
    updateData.widthMeters = parsed;
  }

  if (body.blouseMeters !== undefined) {
    const parsed = parseOptionalPositiveFloat(body.blouseMeters);
    if (parsed === null) {
      return NextResponse.json(
        { error: "Blouse length must be a positive number in meters." },
        { status: 400 }
      );
    }
    updateData.blouseMeters = parsed;
  }

  if (body.weightGrams !== undefined) {
    const weight = Number(body.weightGrams);
    if (!Number.isFinite(weight) || weight <= 0 || weight > 5000) {
      return NextResponse.json(
        { error: "Weight must be a valid positive number in grams." },
        { status: 400 }
      );
    }
    updateData.weightGrams = Math.round(weight);
  }

  if (body.stockQty !== undefined) {
    const qty = Number(body.stockQty);
    if (!Number.isInteger(qty) || qty < 0 || qty > 999) {
      return NextResponse.json(
        { error: "Stock quantity must be a whole number (0 or higher)." },
        { status: 400 }
      );
    }
    updateData.stockQty = qty;
    if (qty === 0) updateData.inStock = false;
  }

  if (typeof body.inStock === "boolean") {
    updateData.inStock = body.inStock;
    if (body.inStock && existing.stockQty === 0 && body.stockQty === undefined) {
      updateData.stockQty = 1;
    }
  }
  if (typeof body.isFeatured === "boolean") {
    updateData.isFeatured = body.isFeatured;
  }

  const cleanMedia = Array.isArray(body.media)
    ? body.media
        .filter(
          (m: { url?: unknown; slot?: unknown }) =>
            m &&
            typeof m.url === "string" &&
            m.url.trim() &&
            ALLOWED_SET.has(String(m.slot || "FRONT"))
        )
        .map(
          (
            m: {
              slot?: string;
              mediaType?: string;
              url: string;
              label?: string;
              sortOrder?: number;
            },
            idx: number
          ) => ({
            slot: String(m.slot || "FRONT"),
            mediaType: String(m.mediaType || (m.slot === "VIDEO" ? "VIDEO" : "IMAGE")),
            url: m.url.trim(),
            label: String(m.label || m.slot || "View"),
            sortOrder: typeof m.sortOrder === "number" ? m.sortOrder : idx + 1,
          })
        )
    : null;

  const updated = await prisma.$transaction(async (tx) => {
    if (cleanMedia !== null) {
      await tx.sareeMedia.deleteMany({ where: { sareeId: id } });
      updateData.media = { create: cleanMedia };
    }

    return tx.saree.update({
      where: { id },
      data: updateData,
      include: {
        collection: true,
        media: { orderBy: { sortOrder: "asc" } },
      },
    });
  });

  revalidateStorefront(updated.slug);
  return NextResponse.json({ saree: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await prisma.saree.delete({ where: { id } }).catch(() => null);
  revalidateStorefront(deleted?.slug);
  return NextResponse.json({ deleted: true });
}
