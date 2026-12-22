import crypto from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "./prisma";
import type { CustomerDTO } from "./types";

export const CUSTOMER_COOKIE_NAME = "tanvi_customer_session";
const CUSTOMER_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function getCustomerAuthSecret(): string {
  const secret = process.env.CUSTOMER_AUTH_SECRET || process.env.ADMIN_SECRET;
  if (process.env.NODE_ENV === "production") {
    if (!secret || secret.length < 32) {
      throw new Error(
        "CUSTOMER_AUTH_SECRET or ADMIN_SECRET must be set and at least 32 characters in production."
      );
    }
    return secret;
  }
  if (!secret || secret.length < 16) {
    throw new Error(
      "CUSTOMER_AUTH_SECRET or ADMIN_SECRET must be set in .env."
    );
  }
  return secret;
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase().slice(0, 160);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  // Normalize 10-digit Indian mobile numbers cleanly
  if (digits.length === 10) return `91${digits}`;
  return digits.slice(0, 15);
}

export function isValidPhone(raw: string): boolean {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.length < 10 || digits.length > 15) return false;
  const last10 = digits.slice(-10);
  // Reject obvious dummy/repeated digit numbers like 9999999999, 0000000000, 1234567890
  if (/^(\d)\1{9}$/.test(last10)) return false;
  if (last10 === "1234567890" || last10 === "0123456789" || last10 === "9876543210") {
    return false;
  }
  // If Indian 10-digit mobile, must start with 6-9
  if (digits.length === 10 || (digits.length === 12 && digits.startsWith("91"))) {
    if (!/^[6-9]/.test(last10)) return false;
  }
  return true;
}

export function formatPhoneDisplay(digits: string): string {
  if (!digits) return "";
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

export function signCustomerSessionToken(
  customerId: string,
  tokenVersion: number
): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: customerId,
      v: tokenVersion,
      exp: Date.now() + CUSTOMER_SESSION_TTL_MS,
      jti: crypto.randomBytes(12).toString("hex"),
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getCustomerAuthSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function decodeCustomerSessionToken(
  token: string | undefined
): { sub: string; v: number; exp: number } | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  let expected: string;
  try {
    expected = crypto
      .createHmac("sha256", getCustomerAuthSecret())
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
      typeof decoded.sub !== "string" ||
      typeof decoded.v !== "number" ||
      typeof decoded.exp !== "number"
    ) {
      return null;
    }
    if (decoded.exp <= Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function getCustomerCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  };
}

export function toCustomerDTO(c: {
  id: string;
  email: string;
  name: string;
  phone: string;
  city: string;
  buyingTimeline: string;
  budgetRange: string;
  isBlocked: boolean;
  googleSub: string | null;
}): CustomerDTO {
  const profileComplete =
    c.name.trim().length >= 2 &&
    isValidPhone(c.phone) &&
    c.city.trim().length >= 2;

  return {
    id: c.id,
    email: c.email,
    name: c.name,
    phone: c.phone,
    city: c.city,
    buyingTimeline: c.buyingTimeline,
    budgetRange: c.budgetRange,
    isBlocked: c.isBlocked,
    profileComplete,
    authProvider: c.googleSub ? "google" : "email",
  };
}

export async function getAuthenticatedCustomer(): Promise<CustomerDTO | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const parsed = decodeCustomerSessionToken(token);
  if (!parsed) return null;

  const customer = await prisma.customer.findUnique({
    where: { id: parsed.sub },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      city: true,
      buyingTimeline: true,
      budgetRange: true,
      isBlocked: true,
      tokenVersion: true,
      googleSub: true,
    },
  });

  if (!customer || customer.tokenVersion !== parsed.v) {
    return null;
  }

  return toCustomerDTO(customer);
}

export function generateEnquiryReferenceCode(): string {
  // 4-digit + 1-letter suffix or 5-digit code e.g. TC-48291
  const num = crypto.randomInt(10000, 99999);
  return `TC-${num}`;
}
