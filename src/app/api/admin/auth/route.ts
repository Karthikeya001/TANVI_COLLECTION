import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  isAdminAuthenticated,
  signSessionToken,
} from "@/lib/auth";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const pin = typeof body.pin === "string" ? body.pin.trim() : "";

  const settings = await prisma.storeSettings.findUnique({ where: { id: "default" } });
  const expectedPin = settings?.adminPin || "630189";

  if (!pin || pin !== expectedPin) {
    return NextResponse.json({ error: "Invalid Admin PIN" }, { status: 401 });
  }

  const token = signSessionToken(expectedPin);
  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
