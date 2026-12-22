"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  LogOut,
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

        {/* STATE 3: 1-Tap Google Sign-In Only */}
        {!customer && !lastEnquiryResult && (
          <div className="mt-4 space-y-4">
            <p className="text-sm leading-relaxed text-[#5F4347]">
              Browsing is completely open. Sign in with 1 tap using Google to add sarees to your bag or chat on WhatsApp — zero OTP waiting, and you stay signed in for 30 days.
            </p>

            {authProviders.google ? (
              <button
                type="button"
                onClick={startGoogleSignIn}
                className="m-tap flex min-h-[52px] w-full items-center justify-center gap-3 rounded-full border-2 border-[#A8864A]/65 bg-white px-5 text-base font-extrabold text-[#3B1C22] shadow-sm hover:border-[#7B1E3A] hover:bg-[#FFFAF3]"
              >
                <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.53 1.7 14.96.6 12 .6 7.36.6 3.37 3.26 1.44 7.13l3.73 2.9C6.06 7.2 8.79 5.04 12 5.04z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.74-2.4 3.58l3.72 2.89c2.17-2 3.7-4.95 3.7-8.71z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.17 14.97a6.94 6.94 0 0 1 0-4.94L1.44 7.13a11.4 11.4 0 0 0 0 10.74l3.73-2.9z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23.4c3.24 0 5.96-1.07 7.95-2.91l-3.72-2.89c-1.07.72-2.44 1.15-4.23 1.15-3.21 0-5.94-2.16-6.91-5.06l-3.73 2.9C3.37 20.74 7.36 23.4 12 23.4z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            ) : (
              <div className="rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] p-4 text-sm text-[#5F4347]">
                Google 1-Tap Sign-In is almost ready. The boutique owner needs to add{" "}
                <code className="font-mono text-xs font-bold text-[#7B1E3A]">GOOGLE_CLIENT_ID</code>{" "}
                and{" "}
                <code className="font-mono text-xs font-bold text-[#7B1E3A]">GOOGLE_CLIENT_SECRET</code>{" "}
                in Vercel Environment Variables.
              </div>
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
