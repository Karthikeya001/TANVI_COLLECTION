import crypto from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

const COOKIE_NAME = "tanvi_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSecret(): string {
  const secret = process.env.ADMIN_SECRET;
  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < 32) {
      throw new Error(
        "ADMIN_SECRET environment variable must be set and at least 32 characters in production."
      );
    }
    return secret;
  }
  if (!secret || secret.length < 16) {
    throw new Error(
      "ADMIN_SECRET environment variable must be set (min 32 chars recommended) in .env."
    );
  }
  return secret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function safeStringEqual(a: string, b: string): boolean {
  const aHash = crypto.createHash("sha256").update(a).digest();
  const bHash = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

export function signSessionToken(tokenVersion: number): string {
  const payload = Buffer.from(
    JSON.stringify({
      jti: crypto.randomBytes(16).toString("hex"),
      exp: Date.now() + SESSION_TTL_MS,
      v: tokenVersion,
    })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function decodeAndVerifySessionSignature(
  token: string | undefined
): { jti: string; exp: number; v: number } | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  let expected: string;
  try {
    expected = crypto
      .createHmac("sha256", getSecret())
      .update(payload)
      .digest("base64url");
  } catch {
    return null;
  }

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (
      typeof decoded.jti !== "string" ||
      typeof decoded.exp !== "number" ||
      typeof decoded.v !== "number"
    ) {
      return null;
    }
    if (decoded.exp <= Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const parsed = decodeAndVerifySessionSignature(token);
  if (!parsed) return false;

  const settings = await prisma.storeSettings.findUnique({
    where: { id: "default" },
    select: { tokenVersion: true },
  });
  const currentVersion = settings?.tokenVersion ?? 1;
  return parsed.v === currentVersion;
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  };
}
