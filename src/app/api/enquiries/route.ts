import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  checkRateLimit,
  getClientIp,
  recordRateLimitFailure,
} from "@/lib/rate-limit";

const ENQUIRY_MAX_PER_WINDOW = 20;
const ENQUIRY_WINDOW_MS = 15 * 60 * 1000;

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [enquiries, sarees, totalQrScans] = await Promise.all([
    prisma.enquiryLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.saree.findMany({
      select: { viewsCount: true, whatsappClicks: true, inStock: true, stockQty: true },
    }),
    prisma.qrScan.count(),
  ]);

  const totalViews = sarees.reduce((acc, s) => acc + s.viewsCount, 0);
  const totalWaClicks = sarees.reduce((acc, s) => acc + s.whatsappClicks, 0);

  return NextResponse.json({
    enquiries,
    stats: {
      totalSarees: sarees.length,
      inStockCount: sarees.filter((s) => s.inStock && s.stockQty > 0).length,
      totalViews,
      totalWaClicks,
      totalEnquiries: enquiries.length,
      totalQrScans,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rateKey = `enquiry:${ip}`;

    const rateCheck = await checkRateLimit({
      key: rateKey,
      maxAttempts: ENQUIRY_MAX_PER_WINDOW,
      windowMs: ENQUIRY_WINDOW_MS,
    });
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many enquiries sent. Please wait a few minutes." },
        { status: 429 }
      );
    }

    await recordRateLimitFailure({
      key: rateKey,
      maxAttempts: ENQUIRY_MAX_PER_WINDOW,
      windowMs: ENQUIRY_WINDOW_MS,
    });

    const body = await req.json();
    const rawItems: unknown[] = Array.isArray(body?.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 20) {
      return NextResponse.json(
        { ok: false, error: "Please select between 1 and 20 sarees." },
        { status: 400 }
      );
    }

    const sanitizedInputs: Array<{ sareeId: string; quantity: number }> = [];
    for (const raw of rawItems) {
      if (!raw || typeof raw !== "object") {
        return NextResponse.json({ ok: false, error: "Invalid item payload" }, { status: 400 });
      }
      const r = raw as { sareeId?: unknown; quantity?: unknown };
      const sareeId = typeof r.sareeId === "string" ? r.sareeId.trim() : "";
      const quantity =
        typeof r.quantity === "number" && Number.isInteger(r.quantity)
          ? r.quantity
          : Number.parseInt(String(r.quantity ?? "1"), 10);

      if (!sareeId || sareeId.length > 64 || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return NextResponse.json({ ok: false, error: "Invalid item quantity or ID" }, { status: 400 });
      }
      sanitizedInputs.push({ sareeId, quantity });
    }

    const uniqueIds = [...new Set(sanitizedInputs.map((i) => i.sareeId))];
    const dbSarees = await prisma.saree.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true, sku: true, title: true },
    });

    const dbMap = new Map(dbSarees.map((s) => [s.id, s]));
    const verifiedItems = sanitizedInputs
      .filter((i) => dbMap.has(i.sareeId))
      .map((i) => {
        const s = dbMap.get(i.sareeId)!;
        return {
          sareeId: s.id,
          sku: s.sku,
          title: s.title,
          quantity: i.quantity,
        };
      });

    if (verifiedItems.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No matching sarees found in catalog." },
        { status: 400 }
      );
    }

    const customerMessage =
      typeof body.customerMessage === "string"
        ? body.customerMessage.trim().slice(0, 600)
        : "";
    const customerName =
      typeof body.customerName === "string"
        ? body.customerName.trim().slice(0, 80)
        : "";
    const customerLocation =
      typeof body.customerLocation === "string"
        ? body.customerLocation.trim().slice(0, 120)
        : "";

    const verifiedIds = [...new Set(verifiedItems.map((i) => i.sareeId))];

    const log = await prisma.$transaction(async (tx) => {
      const created = await tx.enquiryLog.create({
        data: {
          itemsJson: JSON.stringify(verifiedItems),
          customerMessage,
          customerName,
          customerLocation,
        },
      });

      await tx.saree.updateMany({
        where: { id: { in: verifiedIds } },
        data: { whatsappClicks: { increment: 1 } },
      });

      return created;
    });

    return NextResponse.json({ ok: true, id: log.id }, { status: 201 });
  } catch (err) {
    console.error("Enquiry log error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
