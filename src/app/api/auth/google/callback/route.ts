import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CUSTOMER_COOKIE_NAME,
  getCustomerAuthSecret,
  getCustomerCookieOptions,
  normalizeEmail,
  signCustomerSessionToken,
} from "@/lib/customer-auth";
import { safeStringEqual } from "@/lib/auth";
import { isGoogleAuthConfigured } from "@/lib/email-otp";

const OAUTH_STATE_COOKIE = "tanvi_google_oauth";

function parseStateCookie(
  raw: string | undefined
): { state: string; next: string } | null {
  if (!raw || !raw.includes(".")) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;

  try {
    const expected = crypto
      .createHmac("sha256", getCustomerAuthSecret())
      .update(payload)
      .digest("base64url");
    if (!safeStringEqual(sig, expected)) return null;
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      typeof decoded.state !== "string" ||
      typeof decoded.next !== "string" ||
      typeof decoded.exp !== "number" ||
      decoded.exp <= Date.now()
    ) {
      return null;
    }
    const next =
      decoded.next.startsWith("/") && !decoded.next.startsWith("//")
        ? decoded.next
        : "/collections";
    return { state: decoded.state, next };
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const saved = parseStateCookie(req.cookies.get(OAUTH_STATE_COOKIE)?.value);
  const nextPath = saved?.next || "/collections";

  const redirectWithError = (errCode: string) => {
    const url = new URL(nextPath, req.nextUrl.origin);
    url.searchParams.set("auth_error", errCode);
    const res = NextResponse.redirect(url);
    res.cookies.delete(OAUTH_STATE_COOKIE);
    return res;
  };

  if (!isGoogleAuthConfigured()) {
    return redirectWithError("google_not_configured");
  }

  const errorParam = req.nextUrl.searchParams.get("error");
  if (errorParam) {
    return redirectWithError("cancelled");
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code || !state || !saved || !safeStringEqual(state, saved.state)) {
    return redirectWithError("invalid_state");
  }

  try {
    const clientId = process.env.GOOGLE_CLIENT_ID!.trim();
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET!.trim();
    const redirectUri = `${req.nextUrl.origin}/api/auth/google/callback`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return redirectWithError("token_exchange_failed");
    }

    const tokenData = (await tokenRes.json()) as { id_token?: string };
    if (!tokenData.id_token) {
      return redirectWithError("missing_id_token");
    }

    const infoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(
        tokenData.id_token
      )}`
    );
    if (!infoRes.ok) {
      return redirectWithError("invalid_token");
    }

    const info = (await infoRes.json()) as {
      aud?: string;
      sub?: string;
      email?: string;
      email_verified?: string;
      name?: string;
    };

    if (
      info.aud !== clientId ||
      !info.sub ||
      !info.email ||
      info.email_verified !== "true"
    ) {
      return redirectWithError("unverified_email");
    }

    const email = normalizeEmail(info.email);
    const googleSub = info.sub.slice(0, 128);
    const googleName = (info.name || "").trim().slice(0, 80);
    const now = new Date();

    const existing = await prisma.customer.findFirst({
      where: {
        OR: [{ googleSub }, { email }],
      },
    });

    const customer = existing
      ? await prisma.customer.update({
          where: { id: existing.id },
          data: {
            email,
            googleSub,
            emailVerifiedAt: existing.emailVerifiedAt || now,
            lastLoginAt: now,
            name: existing.name || googleName,
          },
        })
      : await prisma.customer.create({
          data: {
            email,
            googleSub,
            name: googleName,
            emailVerifiedAt: now,
            lastLoginAt: now,
          },
        });

    if (customer.isBlocked) {
      return redirectWithError("blocked");
    }

    const successUrl = new URL(nextPath, req.nextUrl.origin);
    successUrl.searchParams.set("verified", "1");
    const res = NextResponse.redirect(successUrl);
    res.cookies.delete(OAUTH_STATE_COOKIE);
    res.cookies.set(
      CUSTOMER_COOKIE_NAME,
      signCustomerSessionToken(customer.id, customer.tokenVersion),
      getCustomerCookieOptions()
    );
    return res;
  } catch (err) {
    console.error("Google callback error:", err);
    return redirectWithError("server_error");
  }
}
