import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [enquiries, sarees] = await Promise.all([
    prisma.enquiryLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.saree.findMany({
      select: { viewsCount: true, whatsappClicks: true, inStock: true },
    }),
  ]);

  const totalViews = sarees.reduce((acc, s) => acc + s.viewsCount, 0);
  const totalWaClicks = sarees.reduce((acc, s) => acc + s.whatsappClicks, 0);

  return NextResponse.json({
    enquiries,
    stats: {
      totalSarees: sarees.length,
      inStockCount: sarees.filter((s) => s.inStock).length,
      totalViews,
      totalWaClicks,
      totalEnquiries: enquiries.length,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [];
    const totalAmount = Number(body.totalAmount) || 0;
    const customerMessage = String(body.customerMessage || "");
    const customerName = String(body.customerName || "");
    const customerLocation = String(body.customerLocation || "");

    const log = await prisma.enquiryLog.create({
      data: {
        itemsJson: JSON.stringify(items),
        totalAmount: Math.round(totalAmount),
        customerMessage,
        customerName,
        customerLocation,
      },
    });

    const sareeIds = items
      .map((i: { sareeId?: string }) => i?.sareeId)
      .filter((id: unknown): id is string => typeof id === "string" && id.length > 0);

    if (sareeIds.length > 0) {
      await prisma.saree.updateMany({
        where: { id: { in: sareeIds } },
        data: { whatsappClicks: { increment: 1 } },
      });
    }

    return NextResponse.json({ ok: true, id: log.id }, { status: 201 });
  } catch (err) {
    console.error("Enquiry log error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
