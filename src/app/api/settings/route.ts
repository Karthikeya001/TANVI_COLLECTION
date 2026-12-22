import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  getAdminCookieOptions,
  hashPassword,
  isAdminAuthenticated,
  signSessionToken,
} from "@/lib/auth";
import { getAdminSettings, getPublicSettings } from "@/lib/store";
import { revalidateStorefront } from "@/lib/revalidate-store";

export async function GET() {
  const isAdmin = await isAdminAuthenticated();
  const settings = isAdmin ? await getAdminSettings() : await getPublicSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const data: Record<string, unknown> = {};

  if (typeof body.brandName === "string" && body.brandName.trim()) {
    data.brandName = body.brandName.trim().slice(0, 80);
  }
  if (typeof body.tagline === "string") {
    data.tagline = body.tagline.trim().slice(0, 120);
  }
  if (typeof body.whatsappNumber === "string" && body.whatsappNumber.trim()) {
    const digits = body.whatsappNumber.replace(/[^\d]/g, "");
    if (digits.length >= 10 && digits.length <= 15) {
      data.whatsappNumber = digits;
    }
  }
  if (typeof body.boutiqueCity === "string") {
    data.boutiqueCity = body.boutiqueCity.trim().slice(0, 100);
  }
  if (typeof body.instagramUrl === "string") {
    data.instagramUrl = body.instagramUrl.trim().slice(0, 200);
  }
  if (typeof body.shippingInfo === "string" && body.shippingInfo.trim()) {
    data.shippingInfo = body.shippingInfo.trim().slice(0, 500);
  }
  if (typeof body.returnsInfo === "string" && body.returnsInfo.trim()) {
    data.returnsInfo = body.returnsInfo.trim().slice(0, 500);
  }
  if (typeof body.paymentInfo === "string" && body.paymentInfo.trim()) {
    data.paymentInfo = body.paymentInfo.trim().slice(0, 500);
  }

  const rawNewPassword =
    typeof body.newAdminPassword === "string"
      ? body.newAdminPassword.trim()
      : typeof body.newAdminPin === "string"
      ? body.newAdminPin.trim()
      : "";

  let rotatedPassword = false;
  if (rawNewPassword) {
    if (rawNewPassword.length < 6 || rawNewPassword.length > 128) {
      return NextResponse.json(
        { error: "New admin password must be between 6 and 128 characters." },
        { status: 400 }
      );
    }
    data.adminPasswordHash = hashPassword(rawNewPassword);
    data.tokenVersion = { increment: 1 };
    rotatedPassword = true;
  }

  const updated = await prisma.storeSettings.update({
    where: { id: "default" },
    data,
  });

  revalidateStorefront();
  const res = NextResponse.json({
    settings: {
      id: updated.id,
      brandName: updated.brandName,
      tagline: updated.tagline,
      whatsappNumber: updated.whatsappNumber,
      boutiqueCity: updated.boutiqueCity,
      instagramUrl: updated.instagramUrl,
      shippingInfo: updated.shippingInfo,
      returnsInfo: updated.returnsInfo,
      paymentInfo: updated.paymentInfo,
    },
  });

  if (rotatedPassword) {
    const nextToken = signSessionToken(updated.tokenVersion);
    res.cookies.set(ADMIN_COOKIE_NAME, nextToken, getAdminCookieOptions());
  }

  return res;
}
