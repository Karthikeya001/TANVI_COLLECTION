import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCustomerAuthSecret } from "@/lib/customer-auth";
import { isGoogleAuthConfigured } from "@/lib/email-otp";

const OAUTH_STATE_COOKIE = "tanvi_google_oauth";

function safeReturnPath(raw: string | null): string {
  if (!raw) return "/collections";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/collections";
  return raw.slice(0, 300);
}

export async function GET(req: NextRequest) {
  const nextPath = safeReturnPath(req.nextUrl.searchParams.get("next"));

  if (!isGoogleAuthConfigured()) {
    const fallback = new URL(nextPath, req.nextUrl.origin);
    fallback.searchParams.set("auth_error", "google_not_configured");
    return NextResponse.redirect(fallback);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID!.trim();
  const redirectUri = `${req.nextUrl.origin}/api/auth/google/callback`;
  const state = crypto.randomBytes(16).toString("hex");

  const payload = Buffer.from(
    JSON.stringify({
      state,
      next: nextPath,
      exp: Date.now() + 10 * 60 * 1000,
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getCustomerAuthSecret())
    .update(payload)
    .digest("base64url");

  const googleUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleUrl.searchParams.set("client_id", clientId);
  googleUrl.searchParams.set("redirect_uri", redirectUri);
  googleUrl.searchParams.set("response_type", "code");
  googleUrl.searchParams.set("scope", "openid email profile");
  googleUrl.searchParams.set("prompt", "select_account");
  googleUrl.searchParams.set("state", state);

  const res = NextResponse.redirect(googleUrl);
  res.cookies.set(OAUTH_STATE_COOKIE, `${payload}.${sig}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return res;
}
