import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const trackView = req.nextUrl.searchParams.get("trackView") === "1";

  const saree = await prisma.saree.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
    },
    include: {
      collection: true,
      media: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!saree) {
    return NextResponse.json({ error: "Saree not found" }, { status: 404 });
  }

  if (trackView) {
    await prisma.saree.update({
      where: { id: saree.id },
      data: { viewsCount: { increment: 1 } },
    });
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
    "lengthMeters",
    "widthMeters",
    "blouseMeters",
    "blouseNote",
    "description",
  ];

  for (const field of stringFields) {
    if (typeof body[field] === "string") {
      updateData[field] = body[field].trim();
    }
  }

  if (body.price !== undefined) updateData.price = Math.round(Number(body.price));
  if (body.originalPrice !== undefined) {
    updateData.originalPrice = body.originalPrice ? Math.round(Number(body.originalPrice)) : null;
  }
  if (body.weightGrams !== undefined) updateData.weightGrams = Number(body.weightGrams) || 620;
  if (typeof body.inStock === "boolean") updateData.inStock = body.inStock;
  if (typeof body.isFeatured === "boolean") updateData.isFeatured = body.isFeatured;

  if (Array.isArray(body.media)) {
    const cleanMedia = body.media
      .filter((m: { url?: string }) => m && typeof m.url === "string" && m.url.trim())
      .map((m: { slot?: string; mediaType?: string; url: string; label?: string; sortOrder?: number }, idx: number) => ({
        slot: String(m.slot || "FRONT"),
        mediaType: String(m.mediaType || (m.slot === "VIDEO" ? "VIDEO" : "IMAGE")),
        url: m.url.trim(),
        label: String(m.label || m.slot || "View"),
        sortOrder: typeof m.sortOrder === "number" ? m.sortOrder : idx + 1,
      }));

    await prisma.sareeMedia.deleteMany({ where: { sareeId: id } });
    updateData.media = { create: cleanMedia };
  }

  const updated = await prisma.saree.update({
    where: { id },
    data: updateData,
    include: {
      collection: true,
      media: { orderBy: { sortOrder: "asc" } },
    },
  });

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
  await prisma.saree.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
