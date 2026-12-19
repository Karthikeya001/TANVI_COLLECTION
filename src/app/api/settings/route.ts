import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { getPublicSettings } from "@/lib/store";

export async function GET() {
  const settings = await getPublicSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const data: Record<string, string> = {};

  if (typeof body.brandName === "string" && body.brandName.trim()) {
    data.brandName = body.brandName.trim();
  }
  if (typeof body.tagline === "string") {
    data.tagline = body.tagline.trim();
  }
  if (typeof body.whatsappNumber === "string" && body.whatsappNumber.trim()) {
    data.whatsappNumber = body.whatsappNumber.replace(/[^\d]/g, "");
  }
  if (typeof body.boutiqueCity === "string") {
    data.boutiqueCity = body.boutiqueCity.trim();
  }
  if (typeof body.instagramUrl === "string") {
    data.instagramUrl = body.instagramUrl.trim();
  }
  if (typeof body.newAdminPin === "string" && body.newAdminPin.trim().length >= 4) {
    data.adminPin = body.newAdminPin.trim();
  }

  const updated = await prisma.storeSettings.update({
    where: { id: "default" },
    data,
  });

  return NextResponse.json({
    settings: {
      id: updated.id,
      brandName: updated.brandName,
      tagline: updated.tagline,
      whatsappNumber: updated.whatsappNumber,
      currencySymbol: updated.currencySymbol,
      boutiqueCity: updated.boutiqueCity,
      instagramUrl: updated.instagramUrl,
    },
  });
}
