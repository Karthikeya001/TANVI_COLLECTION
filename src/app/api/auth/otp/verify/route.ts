import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CUSTOMER_COOKIE_NAME,
  getCustomerCookieOptions,
  isValidEmail,
  normalizeEmail,
  signCustomerSessionToken,
  toCustomerDTO,
} from "@/lib/customer-auth";
import { verifyOtpHash } from "@/lib/email-otp";
import {
  checkRateLimit,
  clearRateLimit,
  getClientIp,
  recordRateLimitFailure,
} from "@/lib/rate-limit";

const VERIFY_WINDOW_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = normalizeEmail(typeof body?.email === "string" ? body.email : "");
    const code = typeof body?.code === "string" ? body.code.replace(/\s+/g, "") : "";

    if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email and 6-digit code." },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const rateKey = `otp_verify:${ip}:${email}`;
    const rateCheck = await checkRateLimit({
      key: rateKey,
      maxAttempts: 8,
      windowMs: VERIFY_WINDOW_MS,
    });
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many wrong attempts. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    const latestOtp = await prisma.emailOtp.findFirst({
      where: {
        email,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!latestOtp || latestOtp.attempts >= 5) {
      await recordRateLimitFailure({
        key: rateKey,
        maxAttempts: 8,
        windowMs: VERIFY_WINDOW_MS,
      });
      return NextResponse.json(
        { ok: false, error: "Verification code expired or invalid. Request a new code." },
        { status: 400 }
      );
    }

    const valid = verifyOtpHash(email, code, latestOtp.codeHash);
    if (!valid) {
      await Promise.all([
        prisma.emailOtp.update({
          where: { id: latestOtp.id },
          data: { attempts: { increment: 1 } },
        }),
        recordRateLimitFailure({
          key: rateKey,
          maxAttempts: 8,
          windowMs: VERIFY_WINDOW_MS,
        }),
      ]);
      return NextResponse.json(
        { ok: false, error: "Incorrect 6-digit code. Please try again." },
        { status: 400 }
      );
    }

    await Promise.all([
      prisma.emailOtp.update({
        where: { id: latestOtp.id },
        data: { consumedAt: new Date() },
      }),
      clearRateLimit(rateKey),
    ]);

    const now = new Date();
    const customer = await prisma.customer.upsert({
      where: { email },
      update: {
        emailVerifiedAt: now,
        lastLoginAt: now,
      },
      create: {
        email,
        emailVerifiedAt: now,
        lastLoginAt: now,
      },
    });

    if (customer.isBlocked) {
      return NextResponse.json(
        {
          ok: false,
          error: "This account has been restricted from WhatsApp enquiries.",
        },
        { status: 403 }
      );
    }

    const token = signCustomerSessionToken(customer.id, customer.tokenVersion);
    const res = NextResponse.json({
      ok: true,
      customer: toCustomerDTO(customer),
    });
    res.cookies.set(CUSTOMER_COOKIE_NAME, token, getCustomerCookieOptions());
    return res;
  } catch (err) {
    console.error("OTP verify error:", err);
    return NextResponse.json(
      { ok: false, error: "Verification failed. Please try again." },
      { status: 500 }
    );
  }
}
