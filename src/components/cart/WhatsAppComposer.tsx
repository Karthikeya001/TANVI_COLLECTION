"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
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
  formatINR,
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
    selectedQuestions,
    customMessage,
    customerName,
    customerLocation,
    settings,
    totalAmount,
    updateQuantity,
    removeItem,
    clearCart,
    toggleQuestion,
    setCustomMessage,
    setCustomerName,
    setCustomerLocation,
    sendWhatsAppOrder,
  } = useCart();

  const [showAllQuestions, setShowAllQuestions] = useState(false);

  const previewText = useMemo(() => {
    if (items.length === 0) return "";
    const originUrl = typeof window !== "undefined" ? window.location.origin : "";
    return buildWhatsAppOrderMessage({
      items,
      selectedQuestions,
      customMessage,
      customerName,
      customerLocation,
      originUrl,
      currencySymbol: settings.currencySymbol,
    });
  }, [
    items,
    selectedQuestions,
    customMessage,
    customerName,
    customerLocation,
    settings.currencySymbol,
  ]);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A8864A]/35 bg-[#FFFAF3] px-6 py-12 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F3E0D6] text-[#7B1E3A]">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h3 className="font-serif-tanvi text-3xl font-semibold text-[#7B1E3A]">
          Your Saree Bag is Empty
        </h3>
        <p className="mt-2 max-w-sm text-base text-[#7A5C5F]">
          Shortlist one or more sarees you love, tap any customer questions, and send everything to Tanvi Collections in one click on WhatsApp.
        </p>
        <Link
          href="/collections"
          onClick={onContinueShopping}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#7B1E3A] px-7 py-3.5 text-base font-bold text-[#FBF3E8] shadow-md transition hover:bg-[#5A0F26]"
        >
          Explore All Collections →
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Zero-Form Trust Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#187A43]/25 bg-[#EAF6EE] px-4 py-3.5 text-[#145A32]">
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#187A43]" />
        <div>
          <p className="text-sm font-bold sm:text-base">
            No Checkout Forms! Order in 1 Click via WhatsApp
          </p>
          <p className="text-xs text-[#1E6B3E] sm:text-sm">
            No address forms or online payment needed right now. All saree photos, measurements &amp; your questions go straight to our boutique WhatsApp.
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
            className="inline-flex items-center gap-1.5 rounded-full border border-[#7B1E3A]/20 px-3 py-1.5 text-xs font-bold text-[#7B1E3A] transition hover:bg-[#F3E0D6]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        </div>

        {items.map((item) => (
          <div
            key={item.sareeId}
            className="flex gap-3.5 rounded-2xl border border-[#A8864A]/35 bg-[#FFFAF3] p-3.5 shadow-sm"
          >
            <Link href={`/saree/${item.slug}`} onClick={onContinueShopping} className="shrink-0">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-28 w-20 rounded-xl border border-[#A8864A]/30 object-cover sm:h-32 sm:w-24"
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
                    className="rounded-lg p-1.5 text-[#7A5C5F] transition hover:bg-[#F3E0D6] hover:text-[#7B1E3A]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#A8864A]">
                  {item.sku} • {item.fabric}
                </p>
                <p className="mt-1 text-sm text-[#7A5C5F]">
                  {item.lengthMeters}m Saree + {item.blouseMeters}m Blouse
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="text-lg font-extrabold text-[#7B1E3A]">
                  {formatINR(item.price * item.quantity, settings.currencySymbol)}
                  {item.quantity > 1 && (
                    <span className="ml-1.5 text-xs font-medium text-[#7A5C5F]">
                      ({formatINR(item.price, settings.currencySymbol)} each)
                    </span>
                  )}
                </div>

                <div className="inline-flex items-center rounded-full border border-[#A8864A]/50 bg-[#FBF3E8] p-0.5">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.sareeId, -1)}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#3B1C22] hover:bg-[#F3E0D6]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[28px] text-center text-sm font-bold text-[#3B1C22]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.sareeId, 1)}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#3B1C22] hover:bg-[#F3E0D6]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Ask More Questions — Suggested Common Customer Questions */}
      <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[#7B1E3A]">
              <HelpCircle className="h-5 w-5 text-[#A8864A]" />
              <h4 className="font-serif-tanvi text-2xl font-semibold">
                Ask More Questions (Tap to Add)
              </h4>
            </div>
            <p className="mt-1 text-sm text-[#7A5C5F]">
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
              <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-[#A8864A]">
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
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-left text-sm font-semibold transition ${
                        active
                          ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8] shadow-sm"
                          : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22] hover:border-[#7B1E3A] hover:bg-[#F3E0D6]"
                      }`}
                    >
                      {active ? (
                        <Check className="h-4 w-4 shrink-0 text-[#D1AE6E]" />
                      ) : (
                        <Plus className="h-4 w-4 shrink-0 text-[#A8864A]" />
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
          className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 py-2.5 text-base text-[#3B1C22] placeholder:text-[#7A5C5F]/70 focus:border-[#7B1E3A] focus:outline-none"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your Name (Optional)"
            className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 py-2.5 text-base text-[#3B1C22] placeholder:text-[#7A5C5F]/70 focus:border-[#7B1E3A] focus:outline-none"
          />
          <input
            type="text"
            value={customerLocation}
            onChange={(e) => setCustomerLocation(e.target.value)}
            placeholder="Delivery City / Pincode (Optional)"
            className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 py-2.5 text-base text-[#3B1C22] placeholder:text-[#7A5C5F]/70 focus:border-[#7B1E3A] focus:outline-none"
          />
        </div>
      </div>

      {/* Live Preview */}
      <div className="rounded-2xl border border-[#187A43]/30 bg-[#F3FAF5] p-4">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#187A43]">
          WhatsApp Message Preview (Sent to Boutique Owner)
        </p>
        <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#21422E] sm:text-sm">
          {previewText}
        </pre>
      </div>

      {/* Total & 1-Click WhatsApp CTA */}
      <div className="space-y-3 border-t border-[#A8864A]/30 pt-4">
        <div className="flex items-center justify-between text-lg font-bold text-[#3B1C22]">
          <span>Estimated Total</span>
          <span className="font-serif-tanvi text-3xl font-bold text-[#7B1E3A]">
            {formatINR(totalAmount, settings.currencySymbol)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => sendWhatsAppOrder()}
          className="flex min-h-[56px] w-full items-center justify-center gap-3 rounded-full bg-[#187A43] px-6 py-3.5 text-lg font-extrabold text-white shadow-lg transition hover:bg-[#136336] active:scale-[0.99]"
        >
          <MessageCircle className="h-6 w-6" />
          <span>Order / Ask on WhatsApp →</span>
        </button>

        <p className="text-center text-xs font-medium text-[#7A5C5F]">
          Opens WhatsApp directly with Tanvi Collections (+91 6281827326) — includes saree links, measurements &amp; selected questions.
        </p>

        {onContinueShopping && (
          <button
            type="button"
            onClick={onContinueShopping}
            className="w-full rounded-full border border-[#7B1E3A]/35 bg-transparent py-3 text-sm font-bold text-[#7B1E3A] transition hover:bg-[#F3E0D6]"
          >
            Continue Browsing Sarees
          </button>
        )}
      </div>
    </div>
  );
}
