import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isValidEmail, normalizeEmail } from "@/lib/customer-auth";
import {
  generateSixDigitOtp,
  hashOtpCode,
  isEmailOtpConfigured,
  sendOtpVerificationEmail,
} from "@/lib/email-otp";
import {
  checkRateLimit,
  getClientIp,
  recordRateLimitFailure,
} from "@/lib/rate-limit";

const IP_WINDOW_MS = 15 * 60 * 1000;
const EMAIL_WINDOW_MS = 10 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Invisible bot honeypot
    if (typeof body?.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const email = normalizeEmail(typeof body?.email === "string" ? body.email : "");
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!isEmailOtpConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Email OTP delivery is not configured yet on the server. Please ask the boutique owner to connect Resend or Gmail SMTP.",
        },
        { status: 503 }
      );
    }

    const ip = getClientIp(req);
    const ipLimit = await checkRateLimit({
      key: `otp_req_ip:${ip}`,
      maxAttempts: 8,
      windowMs: IP_WINDOW_MS,
    });
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many code requests. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const emailLimit = await checkRateLimit({
      key: `otp_req_email:${email}`,
      maxAttempts: 3,
      windowMs: EMAIL_WINDOW_MS,
    });
    if (!emailLimit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "A verification code was already sent. Please wait 10 minutes before requesting another.",
        },
        { status: 429 }
      );
    }

    const existingCustomer = await prisma.customer.findUnique({
      where: { email },
      select: { isBlocked: true },
    });
    if (existingCustomer?.isBlocked) {
      return NextResponse.json(
        {
          ok: false,
          error: "This account has been restricted from WhatsApp enquiries.",
        },
        { status: 403 }
      );
    }

    await Promise.all([
      recordRateLimitFailure({
        key: `otp_req_ip:${ip}`,
        maxAttempts: 8,
        windowMs: IP_WINDOW_MS,
      }),
      recordRateLimitFailure({
        key: `otp_req_email:${email}`,
        maxAttempts: 3,
        windowMs: EMAIL_WINDOW_MS,
      }),
    ]);

    const code = generateSixDigitOtp();
    const codeHash = hashOtpCode(email, code);

    // Invalidate older unused codes for this email cleanly
    await prisma.emailOtp.updateMany({
      where: { email, consumedAt: null },
      data: { consumedAt: new Date() },
    });

    await prisma.emailOtp.create({
      data: {
        email,
        codeHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        ip,
      },
    });

    await sendOtpVerificationEmail(email, code);

    return NextResponse.json({
      ok: true,
      message: "6-digit verification code sent to your email.",
    });
  } catch (err) {
    console.error("OTP request error:", err);
    return NextResponse.json(
      { ok: false, error: "Could not send verification email right now. Please try again." },
      { status: 500 }
    );
  }
}
