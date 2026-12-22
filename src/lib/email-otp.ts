import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { getCustomerAuthSecret } from "./customer-auth";

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function isEmailOtpConfigured(): boolean {
  if (process.env.RESEND_API_KEY?.trim()) return true;
  if (process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim()) {
    return true;
  }
  if (
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  ) {
    return true;
  }
  return false;
}

export function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(email: string, code: string): string {
  return crypto
    .createHmac("sha256", getCustomerAuthSecret())
    .update(`${email.toLowerCase()}:${code.trim()}`)
    .digest("hex");
}

export function verifyOtpHash(email: string, code: string, expectedHash: string): boolean {
  const actual = hashOtpCode(email, code);
  const aBuf = Buffer.from(actual, "hex");
  const bBuf = Buffer.from(expectedHash, "hex");
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export async function sendOtpVerificationEmail(
  recipientEmail: string,
  code: string
): Promise<void> {
  const subject = `${code} is your Tanvi Collections verification code`;
  const text = [
    "Namaste from Tanvi Collections!",
    "",
    `Your 6-digit verification code is: ${code}`,
    "",
    "Enter this code on Tanvi Collections to verify your account, add sarees to your bag, and enquire on WhatsApp.",
    "This code expires in 10 minutes. If you did not request it, you can ignore this email.",
  ].join("\n");

  const html = `
    <div style="font-family: Georgia, serif; background: #fbf3e8; color: #3b1c22; padding: 28px; border-radius: 16px; border: 1px solid #d1ae6e; max-width: 480px; margin: 0 auto;">
      <p style="font-family: system-ui, sans-serif; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #7d602b; font-weight: 700; margin: 0 0 8px;">Tanvi Collections • Nagaram, Secunderabad</p>
      <h1 style="margin: 0 0 12px; font-size: 26px; color: #7b1e3a;">Your Verification Code</h1>
      <p style="font-family: system-ui, sans-serif; font-size: 15px; line-height: 1.5; margin: 0 0 20px;">
        Enter this 6-digit code to verify your account for your Saree Bag and WhatsApp enquiry:
      </p>
      <div style="background: #fffaf3; border: 2px solid #a8864a; border-radius: 12px; padding: 18px; text-align: center; font-family: system-ui, monospace; font-size: 32px; font-weight: 800; letter-spacing: 0.28em; color: #7b1e3a;">
        ${code}
      </div>
      <p style="font-family: system-ui, sans-serif; font-size: 12px; color: #5f4347; margin: 18px 0 0;">
        Expires in 10 minutes. Your details are only used to answer your genuine saree enquiries on WhatsApp.
      </p>
    </div>
  `;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const from =
      process.env.EMAIL_FROM?.trim() || "Tanvi Collections <onboarding@resend.dev>";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [recipientEmail],
        subject,
        html,
        text,
      }),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Resend failed (${res.status}): ${errBody}`);
    }
    return;
  }

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();
  if (gmailUser && gmailPass) {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: gmailUser, pass: gmailPass },
    });
    await transporter.sendMail({
      from: process.env.EMAIL_FROM?.trim() || `Tanvi Collections <${gmailUser}>`,
      to: recipientEmail,
      subject,
      text,
      html,
    });
    return;
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_PORT === "465",
      auth: { user: smtpUser, pass: smtpPass },
    });
    await transporter.sendMail({
      from: process.env.EMAIL_FROM?.trim() || `Tanvi Collections <${smtpUser}>`,
      to: recipientEmail,
      subject,
      text,
      html,
    });
    return;
  }

  throw new Error("EMAIL_NOT_CONFIGURED");
}
