import { NextResponse } from "next/server";
import { getAuthenticatedCustomer } from "@/lib/customer-auth";
import { isEmailOtpConfigured, isGoogleAuthConfigured } from "@/lib/email-otp";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getAuthenticatedCustomer();
  return NextResponse.json({
    customer,
    providers: {
      google: isGoogleAuthConfigured(),
      emailOtp: isEmailOtpConfigured(),
    },
  });
}
