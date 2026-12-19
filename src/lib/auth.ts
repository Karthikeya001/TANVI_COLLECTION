import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "tanvi_admin_session";

function getSecret(): string {
  return process.env.ADMIN_SECRET || "tanvi-collections-session-2026-key";
}

export function signSessionToken(pin: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      pinHash: crypto.createHash("sha256").update(pin).digest("hex").slice(0, 16),
      iat: Date.now(),
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !token.includes(".")) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    // 7-day expiry
    const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
    return typeof decoded.iat === "number" && Date.now() - decoded.iat < maxAgeMs;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
