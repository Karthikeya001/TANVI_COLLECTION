import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const isBlocked = Boolean(body?.isBlocked);
  const blockedReason =
    typeof body?.blockedReason === "string"
      ? body.blockedReason.trim().slice(0, 160)
      : "";

  const updated = await prisma.customer.update({
    where: { id },
    data: {
      isBlocked,
      blockedReason: isBlocked ? blockedReason || "Restricted by boutique admin" : "",
      ...(isBlocked ? { tokenVersion: { increment: 1 } } : {}),
    },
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

  return NextResponse.json({ ok: true, customer: updated });
}
