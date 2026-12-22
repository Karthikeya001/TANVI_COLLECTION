import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim();

  const customers = await prisma.customer.findMany({
    where: q
      ? {
          OR: [
            { email: { contains: q, mode: "insensitive" } },
            { name: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
            { city: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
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
      _count: {
        select: { enquiries: true },
      },
    },
  });

  return NextResponse.json({ customers });
}
