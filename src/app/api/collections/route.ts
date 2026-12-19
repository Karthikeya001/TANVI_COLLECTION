import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { slugify } from "@/lib/store";
import { ensureSeeded } from "@/lib/ensure-seeded";
import { revalidateStorefront } from "@/lib/revalidate-store";

export async function GET() {
  await ensureSeeded();
  const collections = await prisma.collection.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      _count: { select: { sarees: true } },
    },
  });
  return NextResponse.json({ collections });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "Collection name is required" }, { status: 400 });
  }

  const baseSlug = slugify(name);
  const existing = await prisma.collection.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const created = await prisma.collection.create({
    data: {
      name,
      slug,
      description: typeof body.description === "string" ? body.description.trim() : "",
      sortOrder: Number(body.sortOrder) || 99,
    },
  });

  revalidateStorefront();
  return NextResponse.json({ collection: created }, { status: 201 });
}
