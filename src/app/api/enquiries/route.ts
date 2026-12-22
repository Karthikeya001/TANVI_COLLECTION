import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  generateEnquiryReferenceCode,
  getAuthenticatedCustomer,
  isValidPhone,
  normalizePhone,
} from "@/lib/customer-auth";
import { getSiteOrigin } from "@/lib/defaults";
import { getBoutiqueWhatsappNumber } from "@/lib/store";
import {
  buildGeneralWhatsAppMessage,
  buildSareeAvailabilityMessage,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import {
  checkRateLimit,
  getClientIp,
  recordRateLimitFailure,
} from "@/lib/rate-limit";

const IP_MAX_PER_WINDOW = 15;
const IP_WINDOW_MS = 15 * 60 * 1000;
const CUSTOMER_MAX_PER_HOUR = 6;
const CUSTOMER_WINDOW_MS = 60 * 60 * 1000;

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const refQuery = req.nextUrl.searchParams.get("ref")?.trim().replace(/^#/, "");

  const [enquiries, sarees, totalQrScans, totalCustomers, blockedCustomers] =
    await Promise.all([
      prisma.enquiryLog.findMany({
        where: refQuery
          ? { referenceCode: { contains: refQuery, mode: "insensitive" } }
          : undefined,
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.saree.findMany({
        select: {
          viewsCount: true,
          whatsappClicks: true,
          inStock: true,
          stockQty: true,
        },
      }),
      prisma.qrScan.count(),
      prisma.customer.count(),
      prisma.customer.count({ where: { isBlocked: true } }),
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
      totalCustomers,
      blockedCustomers,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const customer = await getAuthenticatedCustomer();
    if (!customer) {
      return NextResponse.json(
        {
          ok: false,
          code: "AUTH_REQUIRED",
          error: "Please verify with Google or Email OTP before messaging on WhatsApp.",
        },
        { status: 401 }
      );
    }

    if (customer.isBlocked) {
      return NextResponse.json(
        {
          ok: false,
          code: "BLOCKED",
          error: "This account has been restricted from WhatsApp enquiries.",
        },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const [ipCheck, custCheck] = await Promise.all([
      checkRateLimit({
        key: `enquiry_ip:${ip}`,
        maxAttempts: IP_MAX_PER_WINDOW,
        windowMs: IP_WINDOW_MS,
      }),
      checkRateLimit({
        key: `enquiry_cust:${customer.id}`,
        maxAttempts: CUSTOMER_MAX_PER_HOUR,
        windowMs: CUSTOMER_WINDOW_MS,
      }),
    ]);

    if (!custCheck.allowed || !ipCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "You have sent several enquiries recently. Please wait a little while or continue in your open WhatsApp chat.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();

    // Allow updating/confirming buyer profile directly on enquiry submit
    const customerName = (
      typeof body?.customerName === "string" && body.customerName.trim()
        ? body.customerName
        : customer.name
    )
      .trim()
      .slice(0, 80);
    const rawPhone =
      typeof body?.customerPhone === "string" && body.customerPhone.trim()
        ? body.customerPhone.trim()
        : customer.phone;
    const customerLocation = (
      typeof body?.customerLocation === "string" && body.customerLocation.trim()
        ? body.customerLocation
        : customer.city
    )
      .trim()
      .slice(0, 120);
    const buyingTimeline = (
      typeof body?.buyingTimeline === "string"
        ? body.buyingTimeline
        : customer.buyingTimeline
    )
      .trim()
      .slice(0, 60);
    const budgetRange = (
      typeof body?.budgetRange === "string" ? body.budgetRange : customer.budgetRange
    )
      .trim()
      .slice(0, 60);

    if (customerName.length < 2 || !isValidPhone(rawPhone) || customerLocation.length < 2) {
      return NextResponse.json(
        {
          ok: false,
          code: "PROFILE_REQUIRED",
          error: "Please enter your valid Name, 10-digit WhatsApp/Mobile Number, and City.",
        },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePhone(rawPhone);
    const source =
      typeof body?.source === "string" ? body.source.trim().slice(0, 32) : "catalog";
    const enquiryType =
      body?.type === "general" || body?.type === "availability"
        ? body.type
        : "items";
    const customMessage =
      typeof body?.customerMessage === "string"
        ? body.customerMessage.trim().slice(0, 600)
        : "";
    const selectedQuestions: string[] = Array.isArray(body?.selectedQuestions)
      ? body.selectedQuestions
          .filter((q: unknown): q is string => typeof q === "string" && q.trim().length > 0)
          .slice(0, 15)
          .map((q: string) => q.trim().slice(0, 160))
      : [];

    const rawItems: unknown[] = Array.isArray(body?.items) ? body.items : [];
    const sanitizedInputs: Array<{ sareeId: string; quantity: number }> = [];

    if (enquiryType !== "general") {
      if (rawItems.length === 0 || rawItems.length > 20) {
        return NextResponse.json(
          { ok: false, error: "Please select between 1 and 20 sarees." },
          { status: 400 }
        );
      }

      for (const raw of rawItems) {
        if (!raw || typeof raw !== "object") {
          return NextResponse.json(
            { ok: false, error: "Invalid item payload" },
            { status: 400 }
          );
        }
        const r = raw as { sareeId?: unknown; quantity?: unknown };
        const sareeId = typeof r.sareeId === "string" ? r.sareeId.trim() : "";
        const quantity =
          typeof r.quantity === "number" && Number.isInteger(r.quantity)
            ? r.quantity
            : Number.parseInt(String(r.quantity ?? "1"), 10);

        if (
          !sareeId ||
          sareeId.length > 64 ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > 20
        ) {
          return NextResponse.json(
            { ok: false, error: "Invalid item quantity or ID" },
            { status: 400 }
          );
        }
        sanitizedInputs.push({ sareeId, quantity });
      }
    }

    const uniqueIds = [...new Set(sanitizedInputs.map((i) => i.sareeId))];
    const dbSarees =
      uniqueIds.length > 0
        ? await prisma.saree.findMany({
            where: { id: { in: uniqueIds } },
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
            },
          })
        : [];

    const dbMap = new Map(dbSarees.map((s) => [s.id, s]));
    const verifiedItems = sanitizedInputs
      .filter((i) => dbMap.has(i.sareeId))
      .map((i) => {
        const s = dbMap.get(i.sareeId)!;
        return {
          sareeId: s.id,
          slug: s.slug,
          sku: s.sku,
          title: s.title,
          fabric: s.fabric,
          lengthMeters: s.lengthMeters,
          widthMeters: s.widthMeters,
          blouseMeters: s.blouseMeters,
          imageUrl: "",
          quantity: i.quantity,
          inStock: s.inStock,
          stockQty: s.stockQty,
        };
      });

    if (enquiryType !== "general" && verifiedItems.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No matching sarees found in catalog." },
        { status: 400 }
      );
    }

    await Promise.all([
      recordRateLimitFailure({
        key: `enquiry_ip:${ip}`,
        maxAttempts: IP_MAX_PER_WINDOW,
        windowMs: IP_WINDOW_MS,
      }),
      recordRateLimitFailure({
        key: `enquiry_cust:${customer.id}`,
        maxAttempts: CUSTOMER_MAX_PER_HOUR,
        windowMs: CUSTOMER_WINDOW_MS,
      }),
    ]);

    // Generate collision-free Verified Reference Code
    let referenceCode = generateEnquiryReferenceCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await prisma.enquiryLog.findUnique({
        where: { referenceCode },
        select: { id: true },
      });
      if (!exists) break;
      referenceCode = generateEnquiryReferenceCode();
    }

    const verifiedIds = [...new Set(verifiedItems.map((i) => i.sareeId))];
    const storedMessage = [selectedQuestions.join(" | "), customMessage]
      .filter(Boolean)
      .join(" — ")
      .slice(0, 600);

    const log = await prisma.$transaction(async (tx) => {
      await tx.customer.update({
        where: { id: customer.id },
        data: {
          name: customerName,
          phone: normalizedPhone,
          city: customerLocation,
          buyingTimeline,
          budgetRange,
        },
      });

      const created = await tx.enquiryLog.create({
        data: {
          referenceCode,
          customerId: customer.id,
          customerEmail: customer.email,
          customerPhone: normalizedPhone,
          itemsJson: JSON.stringify(
            verifiedItems.map((i) => ({
              sareeId: i.sareeId,
              sku: i.sku,
              title: i.title,
              quantity: i.quantity,
            }))
          ),
          customerMessage: storedMessage,
          customerName,
          customerLocation,
          buyingTimeline,
          budgetRange,
          source,
        },
      });

      if (verifiedIds.length > 0) {
        await tx.saree.updateMany({
          where: { id: { in: verifiedIds } },
          data: { whatsappClicks: { increment: 1 } },
        });
      }

      return created;
    });

    const originUrl = getSiteOrigin();
    const waNumber = await getBoutiqueWhatsappNumber();

    let message = "";
    if (enquiryType === "general") {
      message = buildGeneralWhatsAppMessage({
        referenceCode,
        customerName,
        customerPhone: normalizedPhone,
        customerLocation,
        verifiedEmail: customer.email,
        buyingTimeline,
        budgetRange,
        customMessage,
      });
    } else if (enquiryType === "availability" && verifiedItems.length === 1) {
      const target = verifiedItems[0];
      message = buildSareeAvailabilityMessage({
        title: target.title,
        sku: target.sku,
        slug: target.slug,
        originUrl,
        soldOut: !target.inStock || (target.stockQty ?? 1) <= 0,
        referenceCode,
        customerName,
        customerPhone: normalizedPhone,
        customerLocation,
        verifiedEmail: customer.email,
        buyingTimeline,
        budgetRange,
      });
    } else {
      message = buildWhatsAppOrderMessage({
        items: verifiedItems,
        selectedQuestions,
        customMessage,
        customerName,
        customerPhone: normalizedPhone,
        customerLocation,
        verifiedEmail: customer.email,
        buyingTimeline,
        budgetRange,
        referenceCode,
        originUrl,
      });
    }

    const whatsappUrl = buildWhatsAppUrl(waNumber, message);

    return NextResponse.json(
      {
        ok: true,
        enquiryId: log.id,
        referenceCode,
        whatsappUrl,
        message,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enquiry API error:", error);
    return NextResponse.json(
      { ok: false, error: "Could not submit enquiry" },
      { status: 500 }
    );
  }
}
