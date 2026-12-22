"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { PENDING_ACTION_KEY, useCart } from "@/components/cart/CartProvider";
import { useModalA11y } from "@/lib/use-modal-a11y";
import { BUDGET_RANGES, BUYING_TIMELINES } from "@/lib/whatsapp";

export function BuyerGateModal() {
  const {
    customer,
    authProviders,
    gateModalOpen,
    pendingAction,
    lastEnquiryResult,
    enquirySubmitting,
    enquiryError,
    closeBuyerGate,
    setVerifiedCustomer,
    logoutCustomer,
    resumePendingAfterAuth,
    submitWhatsAppEnquiry,
  } = useCart();

  const panelRef = useRef<HTMLDivElement | null>(null);

  useModalA11y({
    isOpen: gateModalOpen,
    containerRef: panelRef,
    onClose: closeBuyerGate,
  });

  // Email OTP state
  const [emailInput, setEmailInput] = useState("");
  const [otpSentTo, setOtpSentTo] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [websiteTrap, setWebsiteTrap] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authMsg, setAuthMsg] = useState("");
  const [authErr, setAuthErr] = useState("");

  // Serious buyer profile state
  const [nameInput, setNameInput] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [cityInput, setCityInput] = useState("");
  const [timeline, setTimeline] = useState("");
  const [budget, setBudget] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileErr, setProfileErr] = useState("");

  useEffect(() => {
    if (!gateModalOpen) return;
    setAuthErr("");
    setAuthMsg("");
    setProfileErr("");
    if (customer) {
      setNameInput(customer.name || "");
      setPhoneInput(
        customer.phone?.startsWith("91") && customer.phone.length === 12
          ? customer.phone.slice(2)
          : customer.phone || ""
      );
      setCityInput(customer.city || "");
      setTimeline(customer.buyingTimeline || "");
      setBudget(customer.budgetRange || "");
    }
  }, [gateModalOpen, customer]);

  if (!gateModalOpen) return null;

  const startGoogleSignIn = () => {
    try {
      if (pendingAction) {
        window.sessionStorage.setItem(
          PENDING_ACTION_KEY,
          JSON.stringify(pendingAction)
        );
      }
    } catch {
      // ignore storage unavailability
    }
    const next = window.location.pathname + window.location.search;
    window.location.href = `/api/auth/google?next=${encodeURIComponent(next)}`;
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr("");
    setAuthMsg("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput.trim(), website: websiteTrap }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthErr(data?.error || "Could not send verification code.");
      } else {
        setOtpSentTo(emailInput.trim().toLowerCase());
        setAuthMsg(data?.message || "6-digit code sent to your email.");
      }
    } catch {
      setAuthErr("Network error while sending code.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErr("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: otpSentTo || emailInput.trim(),
          code: otpCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.customer) {
        setAuthErr(data?.error || "Invalid or expired verification code.");
      } else {
        setVerifiedCustomer(data.customer);
        setOtpCode("");
        await resumePendingAfterAuth(data.customer);
      }
    } catch {
      setAuthErr("Network error while verifying code.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr("");
    setProfileSaving(true);
    try {
      const res = await fetch("/api/customer/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nameInput.trim(),
          phone: phoneInput.trim(),
          city: cityInput.trim(),
          buyingTimeline: timeline,
          budgetRange: budget,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.customer) {
        setProfileErr(data?.error || "Please check your name, mobile, and city.");
      } else {
        setVerifiedCustomer(data.customer);
        if (pendingAction?.kind === "whatsapp") {
          await submitWhatsAppEnquiry(pendingAction.payload, data.customer);
        } else {
          await resumePendingAfterAuth(data.customer);
        }
      }
    } catch {
      setProfileErr("Could not save buyer profile. Please try again.");
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#3B1C22]/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={closeBuyerGate}
      role="dialog"
      aria-modal="true"
      aria-label="Verify Buyer Account"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-[#A8864A]/50 bg-[#FBF3E8] p-5 shadow-2xl focus:outline-none sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#A8864A]/25 pb-3.5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#7D602B]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#7B1E3A]" aria-hidden="true" />
              Tanvi Verified Buyer Check
            </p>
            <h2 className="font-serif-tanvi mt-1 text-2xl font-bold text-[#7B1E3A]">
              {lastEnquiryResult
                ? "Verified WhatsApp Ready"
                : customer?.isBlocked
                ? "Account Restricted"
                : !customer
                ? pendingAction?.kind === "add_to_bag"
                  ? "Sign In to Add to Bag"
                  : "Verify to Chat on WhatsApp"
                : "Your Delivery & Buyer Details"}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeBuyerGate}
            aria-label="Close verification dialog"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#A8864A]/40 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* STATE 1: Blocked customer */}
        {customer?.isBlocked && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#7B1E3A]/35 bg-[#F3E0D6] p-4 text-sm font-semibold text-[#5A0F26]">
              This account ({customer.email}) has been restricted from sending WhatsApp
              enquiries to Tanvi Collections.
            </div>
            <button
              type="button"
              onClick={logoutCustomer}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#7B1E3A] bg-[#FFFAF3] px-4 text-sm font-bold text-[#7B1E3A]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        )}

        {/* STATE 2: Verified Enquiry Reference Ready to Launch */}
        {!customer?.isBlocked && lastEnquiryResult && (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#187A43]/35 bg-[#EAF6EE] p-4 text-[#145A32]">
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#187A43]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#187A43]">
                    Verified Reference Code
                  </p>
                  <p className="mt-0.5 font-serif-tanvi text-3xl font-bold tracking-wide text-[#145A32]">
                    #{lastEnquiryResult.referenceCode}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#1E6B3E]">
                    Your verified code is included inside the message so our boutique team knows this is a genuine enquiry.
                  </p>
                </div>
              </div>
            </div>

            <a
              href={lastEnquiryResult.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="m-tap flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#187A43] px-5 text-base font-extrabold text-white shadow-md hover:bg-[#136336]"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>Open WhatsApp (#{lastEnquiryResult.referenceCode})</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={closeBuyerGate}
              className="min-h-[44px] w-full rounded-full border border-[#A8864A]/45 bg-[#FFFAF3] px-4 text-sm font-bold text-[#3B1C22]"
            >
              Continue Browsing Sarees
            </button>
          </div>
        )}

        {/* STATE 3: Login / Verify (Google or Email 6-Digit OTP) */}
        {!customer && !lastEnquiryResult && (
          <div className="mt-4 space-y-4">
            <p className="text-sm leading-relaxed text-[#5F4347]">
              Browsing is completely open. Verify once to keep spam away from our boutique WhatsApp — you stay signed in for 30 days.
            </p>

            {authErr && (
              <div className="rounded-xl border border-[#7B1E3A]/35 bg-[#F3E0D6] px-3.5 py-2.5 text-xs font-bold text-[#5A0F26]">
                {authErr}
              </div>
            )}
            {authMsg && (
              <div className="rounded-xl border border-[#187A43]/35 bg-[#EAF6EE] px-3.5 py-2.5 text-xs font-bold text-[#145A32]">
                {authMsg}
              </div>
            )}

            {authProviders.google && (
              <button
                type="button"
                onClick={startGoogleSignIn}
                className="m-tap flex min-h-[48px] w-full items-center justify-center gap-3 rounded-full border border-[#A8864A]/60 bg-[#FFFAF3] px-4 text-sm font-extrabold text-[#3B1C22] shadow-sm hover:border-[#7B1E3A] hover:bg-[#F3E0D6]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-black text-[#7B1E3A] shadow-xs">
                  G
                </span>
                <span>Continue with Google (1-Tap)</span>
              </button>
            )}

            {authProviders.google && authProviders.emailOtp && (
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#7D602B]">
                <span className="h-px flex-1 bg-[#A8864A]/30" />
                <span>or verify by email</span>
                <span className="h-px flex-1 bg-[#A8864A]/30" />
              </div>
            )}

            {authProviders.emailOtp ? (
              !otpSentTo ? (
                <form onSubmit={handleRequestOtp} className="space-y-3">
                  {/* Honeypot field */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteTrap}
                    onChange={(e) => setWebsiteTrap(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />
                  <div>
                    <label
                      htmlFor="tanvi-verify-email"
                      className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#5F4347]"
                    >
                      Your Email Address
                    </label>
                    <input
                      id="tanvi-verify-email"
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="name@example.com"
                      className="min-h-[48px] w-full rounded-xl border border-[#A8864A]/50 bg-[#FFFAF3] px-3.5 text-base text-[#3B1C22] placeholder:text-[#5F4347]/65 focus:border-[#7B1E3A] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="m-tap flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#7B1E3A] px-5 text-sm font-extrabold text-[#FBF3E8] hover:bg-[#5A0F26] disabled:opacity-60"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {authLoading ? "Sending 6-Digit Code..." : "Send 6-Digit Email Code"}
                    </span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <p className="text-xs font-semibold text-[#5F4347]">
                    Sent to <strong className="text-[#3B1C22]">{otpSentTo}</strong>{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSentTo("");
                        setOtpCode("");
                        setAuthMsg("");
                      }}
                      className="ml-1 font-bold text-[#7B1E3A] underline"
                    >
                      Change
                    </button>
                  </p>
                  <div>
                    <label
                      htmlFor="tanvi-otp-code"
                      className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#5F4347]"
                    >
                      Enter 6-Digit Code
                    </label>
                    <input
                      id="tanvi-otp-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="123456"
                      className="min-h-[50px] w-full rounded-xl border border-[#A8864A]/50 bg-[#FFFAF3] px-3.5 text-center text-xl font-extrabold tracking-[0.35em] tabular-nums text-[#7B1E3A] focus:border-[#7B1E3A] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading || otpCode.length < 6}
                    className="m-tap flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#7B1E3A] px-5 text-sm font-extrabold text-[#FBF3E8] hover:bg-[#5A0F26] disabled:opacity-60"
                  >
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <span>{authLoading ? "Verifying..." : "Verify & Continue"}</span>
                  </button>
                </form>
              )
            ) : (
              !authProviders.google && (
                <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-4 text-sm text-[#5F4347]">
                  Customer verification is being activated by Tanvi Collections. Please check back shortly.
                </div>
              )
            )}
          </div>
        )}

        {/* STATE 4: Verified Customer Completing 5-Second Buyer Profile */}
        {customer && !customer.isBlocked && !lastEnquiryResult && (
          <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[#A8864A]/35 bg-[#FFFAF3] px-3.5 py-2.5 text-xs">
              <span className="inline-flex min-w-0 items-center gap-1.5 font-bold text-[#187A43]">
                <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{customer.email}</span>
              </span>
              <button
                type="button"
                onClick={logoutCustomer}
                className="shrink-0 font-bold text-[#7B1E3A] underline underline-offset-2"
              >
                Switch
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#5F4347]">
              Add your WhatsApp number &amp; city once so our boutique team can reply with exact pricing and availability.
            </p>

            {(profileErr || enquiryError) && (
              <div className="rounded-xl border border-[#7B1E3A]/35 bg-[#F3E0D6] px-3.5 py-2.5 text-xs font-bold text-[#5A0F26]">
                {profileErr || enquiryError}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#5F4347]">
                Full Name *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Lakshmi Devi"
                className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/50 bg-[#FFFAF3] px-3.5 text-base text-[#3B1C22] focus:border-[#7B1E3A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#5F4347]">
                WhatsApp / Mobile Number *
              </label>
              <input
                type="tel"
                required
                inputMode="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="10-digit mobile number"
                className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/50 bg-[#FFFAF3] px-3.5 text-base text-[#3B1C22] focus:border-[#7B1E3A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#5F4347]">
                Delivery City / Area *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="e.g. Hyderabad, Vijayawada, Bengaluru"
                className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/50 bg-[#FFFAF3] px-3.5 text-base text-[#3B1C22] focus:border-[#7B1E3A] focus:outline-none"
              />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5F4347]">
                When are you looking to buy? (Optional)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BUYING_TIMELINES.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setTimeline((prev) => (prev === opt ? "" : opt))}
                    className={`min-h-[38px] rounded-full border px-3 py-1 text-xs font-bold transition ${
                      timeline === opt
                        ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                        : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5F4347]">
                Budget Comfort (Optional)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_RANGES.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setBudget((prev) => (prev === opt ? "" : opt))}
                    className={`min-h-[38px] rounded-full border px-3 py-1 text-xs font-bold transition ${
                      budget === opt
                        ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                        : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={profileSaving || enquirySubmitting}
              className="m-tap mt-2 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#187A43] px-5 text-base font-extrabold text-white shadow-md hover:bg-[#136336] disabled:opacity-60"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>
                {profileSaving || enquirySubmitting
                  ? "Preparing Verified WhatsApp..."
                  : pendingAction?.kind === "whatsapp"
                  ? "Save & Open WhatsApp →"
                  : "Save Verified Profile"}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
