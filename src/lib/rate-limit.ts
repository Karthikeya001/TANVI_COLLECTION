import type { NextRequest } from "next/server";
import { prisma } from "./prisma";

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

export async function checkRateLimit(params: {
  key: string;
  maxAttempts: number;
  windowMs: number;
}): Promise<{ allowed: boolean; retryAfterSec?: number }> {
  const now = new Date();
  const record = await prisma.loginAttempt.findUnique({
    where: { key: params.key },
  });

  if (!record) return { allowed: true };

  if (record.lockedUntil && record.lockedUntil > now) {
    const retryAfterSec = Math.ceil(
      (record.lockedUntil.getTime() - now.getTime()) / 1000
    );
    return { allowed: false, retryAfterSec };
  }

  if (now.getTime() - record.windowStart.getTime() > params.windowMs) {
    return { allowed: true };
  }

  if (record.count >= params.maxAttempts) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil(
        (record.windowStart.getTime() + params.windowMs - now.getTime()) / 1000
      ),
    };
  }

  return { allowed: true };
}

export async function recordRateLimitFailure(params: {
  key: string;
  maxAttempts: number;
  windowMs: number;
}): Promise<void> {
  const now = new Date();
  const existing = await prisma.loginAttempt.findUnique({
    where: { key: params.key },
  });

  if (
    !existing ||
    now.getTime() - existing.windowStart.getTime() > params.windowMs
  ) {
    await prisma.loginAttempt.upsert({
      where: { key: params.key },
      update: { count: 1, windowStart: now, lockedUntil: null },
      create: { key: params.key, count: 1, windowStart: now, lockedUntil: null },
    });
    return;
  }

  const nextCount = existing.count + 1;
  const lockedUntil =
    nextCount >= params.maxAttempts
      ? new Date(now.getTime() + params.windowMs)
      : null;

  await prisma.loginAttempt.update({
    where: { key: params.key },
    data: { count: nextCount, lockedUntil },
  });
}

export async function clearRateLimit(key: string): Promise<void> {
  await prisma.loginAttempt
    .deleteMany({ where: { key } })
    .catch(() => {});
}
