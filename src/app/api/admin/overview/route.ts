import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureSeeded } from "@/lib/ensure-seeded";
import { getAdminSettings } from "@/lib/store";
import { ALLOWED_STOREFRONT_SLOTS } from "@/lib/defaults";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureSeeded();

  const sarees = await prisma.saree.findMany({
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    include: {
      collection: true,
      media: {
        where: { slot: { in: [...ALLOWED_STOREFRONT_SLOTS] } },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  const collections = await prisma.collection.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      _count: { select: { sarees: true } },
    },
  });

  const enquiries = await prisma.enquiryLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const customers = await prisma.customer.findMany({
    orderBy: [{ isBlocked: "desc" }, { lastLoginAt: "desc" }],
    take: 150,
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      city: true,
      buyingTimeline: true,
      budgetRange: true,
      isBlocked: true,
      blockedReason: true,
      googleSub: true,
      lastLoginAt: true,
      createdAt: true,
      _count: { select: { enquiries: true } },
    },
  });

  const totalQrScans = await prisma.qrScan.count();
  const totalEnquiriesCount = await prisma.enquiryLog.count();
  const settings = await getAdminSettings();

  const totalViews = sarees.reduce((acc, s) => acc + s.viewsCount, 0);
  const totalWaClicks = sarees.reduce((acc, s) => acc + s.whatsappClicks, 0);

  return NextResponse.json({
    sarees,
    collections,
    enquiries,
    customers,
    settings,
    stats: {
      totalSarees: sarees.length,
      inStockCount: sarees.filter((s) => s.inStock && s.stockQty > 0).length,
      totalViews,
      totalWaClicks,
      totalEnquiries: totalEnquiriesCount,
      totalQrScans,
    },
  });
}
