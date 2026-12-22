"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useCart } from "./CartProvider";
import {
  CUSTOMER_QUESTION_GROUPS,
  buildWhatsAppOrderMessage,
} from "@/lib/whatsapp";

export function WhatsAppComposer({
  onContinueShopping,
  compact = false,
}: {
  onContinueShopping?: () => void;
  compact?: boolean;
}) {
  const {
    items,
    customerName,
    customerLocation,
    settings,
    customer,
    enquirySubmitting,
    lastEnquiryResult,
    cartNotices,
    dismissCartNotices,
    validateCart,
    updateQuantity,
    removeItem,
    clearCart,
    setCustomerName,
    setCustomerLocation,
    sendWhatsAppOrder,
    submitWhatsAppEnquiry,
    openBuyerGate,
  } = useCart();

  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [customMessage, setCustomMessage] = useState("");
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [lastWaUrl, setLastWaUrl] = useState<string | null>(null);

  useEffect(() => {
    void validateCart();
  }, [validateCart]);

  const toggleQuestion = (q: string) => {
    setSelectedQuestions((prev) =>
      prev.includes(q) ? prev.filter((item) => item !== q) : [...prev, q]
    );
  };

  const inStockItems = useMemo(
    () => items.filter((i) => i.inStock !== false && (i.stockQty ?? 1) > 0),
    [items]
  );

  const previewText = useMemo(() => {
    if (inStockItems.length === 0) return "";
    const originUrl = typeof window !== "undefined" ? window.location.origin : "";
    return buildWhatsAppOrderMessage({
      items: inStockItems,
      selectedQuestions,
      customMessage,
      customerName,
      customerLocation,
      originUrl,
    });
  }, [
    inStockItems,
    selectedQuestions,
    customMessage,
    customerName,
    customerLocation,
  ]);

  const handleSend = async () => {
    if (inStockItems.length === 0) return;
    const res = await sendWhatsAppOrder(inStockItems, selectedQuestions, customMessage);
    if (res) {
      setLastWaUrl(res.whatsappUrl);
      setSelectedQuestions([]);
      setCustomMessage("");
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A8864A]/35 bg-[#FFFAF3] px-6 py-12 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3E0D6] text-[#7B1E3A]">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h3 className="font-serif-tanvi text-3xl font-semibold text-[#7B1E3A]">
          Your Saree Bag is Empty
        </h3>
        <p className="mt-2 max-w-sm text-base text-[#5F4347]">
          Shortlist one or more sarees you love, tap any customer questions, and ask for pricing &amp; availability on WhatsApp in one click.
        </p>
        <Link
          href="/collections"
          onClick={onContinueShopping}
          className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#7B1E3A] px-7 py-3 text-base font-bold text-[#FBF3E8] shadow-md transition hover:bg-[#5A0F26]"
        >
          Explore All Collections →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {lastWaUrl && (
        <div className="rounded-2xl border border-[#187A43]/35 bg-[#EAF6EE] p-4 text-[#145A32] shadow-sm">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#187A43]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold sm:text-base">
                WhatsApp Enquiry Ready!{" "}
                {lastEnquiryResult?.referenceCode && (
                  <span className="ml-1 rounded-full bg-[#187A43] px-2.5 py-0.5 text-xs font-extrabold text-white">
                    #{lastEnquiryResult.referenceCode}
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-xs text-[#1E6B3E] sm:text-sm">
                Our boutique team will reply shortly with current pricing and availability.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <a
                  href={lastWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#187A43] px-4 text-xs font-extrabold text-white hover:bg-[#136336]"
                >
                  <span>WhatsApp didn&apos;t open? Tap here</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    setLastWaUrl(null);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#7B1E3A]/40 bg-[#FFFAF3] px-4 text-xs font-bold text-[#7B1E3A] hover:bg-[#F3E0D6]"
                >
                  Clear bag
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {cartNotices.length > 0 && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#7B1E3A]/30 bg-[#F3E0D6] px-4 py-3 text-sm font-semibold text-[#5A0F26]">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7B1E3A]" aria-hidden="true" />
            <ul className="space-y-0.5">
              {cartNotices.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={dismissCartNotices}
            className="text-xs font-bold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Zero-Form Trust Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#187A43]/25 bg-[#EAF6EE] px-4 py-3.5 text-[#145A32]">
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#187A43]" aria-hidden="true" />
        <div>
          <p className="text-sm font-bold sm:text-base">
            No Checkout Forms! Ask Price &amp; Order in 1 Click
          </p>
          <p className="text-xs text-[#1E6B3E] sm:text-sm">
            No address forms or online payment needed here. Your shortlisted sarees, measurements &amp; questions go straight to our boutique WhatsApp.
          </p>
        </div>
      </div>

      {/* Cart Items */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-serif-tanvi text-2xl font-semibold text-[#7B1E3A]">
            Shortlisted Sarees ({items.reduce((a, b) => a + b.quantity, 0)})
          </h4>
          <button
            type="button"
            onClick={clearCart}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#7B1E3A]/20 px-3 py-1.5 text-xs font-bold text-[#7B1E3A] transition hover:bg-[#F3E0D6]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear All
          </button>
        </div>

        {items.map((item) => {
          const isAvailable = item.inStock !== false && (item.stockQty ?? 1) > 0;
          const cap = Math.max(1, item.stockQty ?? 99);

          return (
            <div
              key={item.sareeId}
              className="flex gap-3.5 rounded-2xl border border-[#A8864A]/35 bg-[#FFFAF3] p-3.5 shadow-sm"
            >
              <Link href={`/saree/${item.slug}`} onClick={onContinueShopping} className="shrink-0">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  width={96}
                  height={128}
                  sizes="96px"
                  className={`h-28 w-20 rounded-xl border border-[#A8864A]/30 object-cover object-top sm:h-32 sm:w-24 ${
                    !isAvailable ? "opacity-65 grayscale-[25%]" : ""
                  }`}
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/saree/${item.slug}`}
                      onClick={onContinueShopping}
                      className="font-serif-tanvi text-xl font-semibold leading-tight text-[#3B1C22] hover:text-[#7B1E3A]"
                    >
                      {item.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.sareeId)}
                      aria-label={`Remove ${item.title}`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#5F4347] transition hover:bg-[#F3E0D6] hover:text-[#7B1E3A]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#7D602B]">
                    {item.sku} • {item.fabric}
                  </p>
                  <p className="mt-1 text-sm text-[#5F4347]">
                    {item.lengthMeters}m Saree + {item.blouseMeters}m Blouse
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  {isAvailable ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#187A43]">
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Ask price on WhatsApp
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        submitWhatsAppEnquiry({
                          type: "availability",
                          items: [item],
                          source: "bag",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E0D6] px-3 py-1 text-xs font-extrabold text-[#7B1E3A] underline underline-offset-2"
                    >
                      Sold Out · Ask availability
                    </button>
                  )}

                  {isAvailable && (
                    <div className="inline-flex items-center rounded-full border border-[#A8864A]/50 bg-[#FBF3E8] p-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.sareeId, -1)}
                        aria-label="Decrease quantity"
                        className="flex h-9 w-9 items-center justify-center rounded-full text-[#3B1C22] hover:bg-[#F3E0D6]"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="min-w-[28px] text-center text-sm font-bold tabular-nums text-[#3B1C22]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= cap}
                        onClick={() => updateQuantity(item.sareeId, 1)}
                        aria-label="Increase quantity"
                        className="flex h-9 w-9 items-center justify-center rounded-full text-[#3B1C22] hover:bg-[#F3E0D6] disabled:opacity-35"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ask More Questions */}
      <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[#7B1E3A]">
              <HelpCircle className="h-5 w-5 text-[#7D602B]" aria-hidden="true" />
              <h4 className="font-serif-tanvi text-2xl font-semibold">
                Ask More Questions (Tap to Add)
              </h4>
            </div>
            <p className="mt-1 text-sm text-[#5F4347]">
              Not sure what to check before buying? Tap any common question below to include it automatically in your WhatsApp message:
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          {(showAllQuestions
            ? CUSTOMER_QUESTION_GROUPS
            : CUSTOMER_QUESTION_GROUPS.slice(0, compact ? 2 : 3)
          ).map((group) => (
            <div key={group.category}>
              <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-[#7D602B]">
                {group.category}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => {
                  const active = selectedQuestions.includes(item.question);
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => toggleQuestion(item.question)}
                      aria-pressed={active}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-left text-sm font-semibold transition ${
                        active
                          ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8] shadow-sm"
                          : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22] hover:border-[#7B1E3A] hover:bg-[#F3E0D6]"
                      }`}
                    >
                      {active ? (
                        <Check className="h-4 w-4 shrink-0 text-[#D1AE6E]" aria-hidden="true" />
                      ) : (
                        <Plus className="h-4 w-4 shrink-0 text-[#7D602B]" aria-hidden="true" />
                      )}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {compact && CUSTOMER_QUESTION_GROUPS.length > 2 && (
            <button
              type="button"
              onClick={() => setShowAllQuestions((v) => !v)}
              className="text-sm font-bold text-[#7B1E3A] underline underline-offset-4"
            >
              {showAllQuestions ? "Show fewer suggestions" : "Show more suggested questions +"}
            </button>
          )}
        </div>
      </div>

      {/* Custom Note + Optional Name/City */}
      <div className="space-y-3 rounded-2xl border border-[#A8864A]/35 bg-[#FFFAF3] p-4 sm:p-5">
        <label className="block text-sm font-bold text-[#3B1C22]">
          Your Custom Message or Specific Wish (Optional)
        </label>
        <textarea
          value={customMessage}
          onChange={(e) => setCustomMessage(e.target.value)}
          rows={3}
          placeholder="e.g., Need fall & pico done, please share video in natural daylight, delivery needed before Friday..."
          className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 py-2.5 text-base text-[#3B1C22] placeholder:text-[#5F4347]/70 focus:border-[#7B1E3A] focus:outline-none"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your Name (Optional)"
            className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 py-2.5 text-base text-[#3B1C22] placeholder:text-[#5F4347]/70 focus:border-[#7B1E3A] focus:outline-none"
          />
          <input
            type="text"
            value={customerLocation}
            onChange={(e) => setCustomerLocation(e.target.value)}
            placeholder="Delivery City / Pincode (Optional)"
            className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 py-2.5 text-base text-[#3B1C22] placeholder:text-[#5F4347]/70 focus:border-[#7B1E3A] focus:outline-none"
          />
        </div>
      </div>

      {/* Live Preview */}
      {previewText && (
        <div className="rounded-2xl border border-[#187A43]/30 bg-[#F3FAF5] p-4">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#187A43]">
            WhatsApp Message Preview (Sent to Boutique Owner)
          </p>
          <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#21422E] sm:text-sm">
            {previewText}
          </pre>
        </div>
      )}

      {/* Sticky Footer CTA */}
      <div className="sticky bottom-0 z-10 -mx-4 space-y-2.5 border-t border-[#A8864A]/35 bg-[#FBF3E8]/98 px-4 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pt-3 shadow-[0_-6px_18px_rgba(59,28,34,0.08)] backdrop-blur-md sm:-mx-5 sm:px-5">
        <button
          type="button"
          disabled={inStockItems.length === 0 || enquirySubmitting}
          onClick={handleSend}
          className="flex min-h-[54px] w-full items-center justify-center gap-3 rounded-full bg-[#187A43] px-6 py-3 text-base font-extrabold text-white shadow-lg transition hover:bg-[#136336] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#5F4347]/50 sm:text-lg"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>
            {enquirySubmitting
              ? "Preparing Verified WhatsApp..."
              : inStockItems.length === 0
              ? "All Bag Items Sold Out"
              : customer?.profileComplete
              ? "Send Verified Bag on WhatsApp →"
              : "Verify & Send on WhatsApp →"}
          </span>
        </button>

        <p className="text-center text-xs font-medium text-[#5F4347]">
          {customer?.email ? (
            <>
              Verified as <strong>{customer.email}</strong>{" "}
              <button
                type="button"
                onClick={() => openBuyerGate(null)}
                className="font-bold text-[#7B1E3A] underline underline-offset-2"
              >
                Edit mobile/city
              </button>
            </>
          ) : (
            `Verified WhatsApp Enquiry with ${settings.brandName} · Includes #TC ref code`
          )}
        </p>

        {onContinueShopping && (
          <button
            type="button"
            onClick={onContinueShopping}
            className="min-h-[40px] w-full rounded-full border border-[#7B1E3A]/35 bg-transparent py-2 text-xs font-bold text-[#7B1E3A] transition hover:bg-[#F3E0D6]"
          >
            Continue Browsing Sarees
          </button>
        )}
      </div>
    </div>
  );
}
