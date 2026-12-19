import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  getAdminCookieOptions,
  hashPassword,
  isAdminAuthenticated,
  safeStringEqual,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { getPublicSettings } from "@/lib/store";
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  recordRateLimitFailure,
} from "@/lib/rate-limit";

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const GENERIC_AUTH_ERROR = "Invalid credentials or temporarily locked. Please try again later.";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rateKey = `admin:${ip}`;

  const rateCheck = await checkRateLimit({
    key: rateKey,
    maxAttempts: LOGIN_MAX_ATTEMPTS,
    windowMs: LOGIN_WINDOW_MS,
  });

  if (!rateCheck.allowed) {
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 429 });
  }

  let body: { password?: unknown; pin?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 400 });
  }

  const submitted =
    typeof body.password === "string"
      ? body.password.trim()
      : typeof body.pin === "string"
      ? body.pin.trim()
      : "";

  if (!submitted || submitted.length > 128) {
    await recordRateLimitFailure({
      key: rateKey,
      maxAttempts: LOGIN_MAX_ATTEMPTS,
      windowMs: LOGIN_WINDOW_MS,
    });
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
  }

  // Ensure default StoreSettings exists cleanly
  await getPublicSettings();
  let settings = await prisma.storeSettings.findUnique({
    where: { id: "default" },
    select: { adminPasswordHash: true, tokenVersion: true },
  });

  let valid = false;

  if (settings?.adminPasswordHash) {
    valid = verifyPassword(submitted, settings.adminPasswordHash);
  } else {
    const bootstrap = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim();
    if (!bootstrap) {
      return NextResponse.json(
        { error: "Admin login is not configured on this server." },
        { status: 503 }
      );
    }
    valid = safeStringEqual(submitted, bootstrap);
    if (valid) {
      settings = await prisma.storeSettings.update({
        where: { id: "default" },
        data: { adminPasswordHash: hashPassword(bootstrap) },
        select: { adminPasswordHash: true, tokenVersion: true },
      });
    }
  }

  if (!valid) {
    await recordRateLimitFailure({
      key: rateKey,
      maxAttempts: LOGIN_MAX_ATTEMPTS,
      windowMs: LOGIN_WINDOW_MS,
    });
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
  }

  await clearRateLimit(rateKey);

  const token = signSessionToken(settings?.tokenVersion ?? 1);
  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    ...getAdminCookieOptions(),
    maxAge: 0,
  });
  return res;
}
