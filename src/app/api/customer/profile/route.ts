import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAuthenticatedCustomer,
  isValidPhone,
  normalizePhone,
  toCustomerDTO,
} from "@/lib/customer-auth";

const ALLOWED_TIMELINES = new Set([
  "Buying this week",
  "Upcoming function",
  "Just checking range",
  "",
]);

const ALLOWED_BUDGETS = new Set([
  "Under ₹4,000",
  "₹4,000 – ₹7,000",
  "₹7,000+",
  "Bridal / Heirloom",
  "",
]);

export async function PATCH(req: NextRequest) {
  const sessionCustomer = await getAuthenticatedCustomer();
  if (!sessionCustomer) {
    return NextResponse.json(
      { ok: false, error: "Please verify your account first." },
      { status: 401 }
    );
  }
  if (sessionCustomer.isBlocked) {
    return NextResponse.json(
      { ok: false, error: "This account has been restricted from enquiries." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";
    const rawPhone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const city = typeof body?.city === "string" ? body.city.trim().slice(0, 100) : "";
    const buyingTimeline =
      typeof body?.buyingTimeline === "string" ? body.buyingTimeline.trim() : "";
    const budgetRange =
      typeof body?.budgetRange === "string" ? body.budgetRange.trim() : "";

    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Please enter your full name (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (!isValidPhone(rawPhone)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please enter a valid 10-digit WhatsApp / mobile number.",
        },
        { status: 400 }
      );
    }
    if (city.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Please enter your delivery city or area." },
        { status: 400 }
      );
    }

    const cleanTimeline = ALLOWED_TIMELINES.has(buyingTimeline)
      ? buyingTimeline
      : "";
    const cleanBudget = ALLOWED_BUDGETS.has(budgetRange) ? budgetRange : "";

    const updated = await prisma.customer.update({
      where: { id: sessionCustomer.id },
      data: {
        name,
        phone: normalizePhone(rawPhone),
        city,
        buyingTimeline: cleanTimeline,
        budgetRange: cleanBudget,
      },
    });

    return NextResponse.json({
      ok: true,
      customer: toCustomerDTO(updated),
    });
  } catch (err) {
    console.error("Update customer profile error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to save buyer profile." },
      { status: 500 }
    );
  }
}
