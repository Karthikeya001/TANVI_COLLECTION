"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Heart,
  HelpCircle,
  MessageCircle,
  Plus,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import type { SareeDTO } from "@/lib/types";
import { RealismViewer } from "./RealismViewer";
import { useCart } from "@/components/cart/CartProvider";
import { CUSTOMER_QUESTION_GROUPS, formatINR } from "@/lib/whatsapp";

export function SareeDetailClient({ saree }: { saree: SareeDTO }) {
  const {
    addItem,
    savedIds,
    toggleSaved,
    settings,
    selectedQuestions,
    toggleQuestion,
    customMessage,
    setCustomMessage,
    sendWhatsAppOrder,
  } = useCart();

  const [copiedShare, setCopiedShare] = useState(false);

  // Track view once per visit
  useEffect(() => {
    fetch(`/api/sarees/${saree.id}?trackView=1`).catch(() => {});
  }, [saree.id]);

  const frontImg =
    saree.media.find((m) => m.slot === "FRONT")?.url ||
    saree.media[0]?.url ||
    "/images/tanvi-logo.webp";

  const isSaved = savedIds.includes(saree.id);
  const discountPct =
    saree.originalPrice && saree.originalPrice > saree.price
      ? Math.round(((saree.originalPrice - saree.price) / saree.originalPrice) * 100)
      : 0;

  const cartItemPayload = {
    sareeId: saree.id,
    slug: saree.slug,
    sku: saree.sku,
    title: saree.title,
    price: saree.price,
    originalPrice: saree.originalPrice,
    imageUrl: frontImg,
    fabric: saree.fabric,
    lengthMeters: saree.lengthMeters,
    widthMeters: saree.widthMeters,
    blouseMeters: saree.blouseMeters,
  };

  const handleDirectWhatsApp = () => {
    sendWhatsAppOrder(
      [{ ...cartItemPayload, quantity: 1 }],
      selectedQuestions,
      customMessage
    );
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: saree.title,
          text: `Check out this saree from Tanvi Collections (${formatINR(
            saree.price,
            settings.currencySymbol
          )})`,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      // ignore
    }
  };

  const angleCards = saree.media.filter(
    (m) => m.mediaType === "IMAGE" && m.slot !== "SPIN_GIF"
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-5 sm:px-6">
      {/* Top Breadcrumb Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 rounded-full border border-[#A8864A]/45 bg-[#FFFAF3] px-4 py-2 text-sm font-bold text-[#3B1C22] transition hover:bg-[#F3E0D6]"
        >
          <ArrowLeft className="h-4 w-4 text-[#7B1E3A]" />
          <span>Back to All Collections</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#A8864A]/45 bg-[#FFFAF3] px-4 py-2 text-sm font-bold text-[#3B1C22] transition hover:bg-[#F3E0D6]"
          >
            <Share2 className="h-4 w-4 text-[#7B1E3A]" />
            <span>{copiedShare ? "Link Copied!" : "Share"}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleSaved(saree.id)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#A8864A]/45 bg-[#FFFAF3] px-4 py-2 text-sm font-bold text-[#7B1E3A] transition hover:bg-[#F3E0D6]"
          >
            <Heart className={`h-4 w-4 ${isSaved ? "fill-[#7B1E3A]" : ""}`} />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Sticky Detail Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Realism Studio */}
        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <RealismViewer title={saree.title} media={saree.media} />
        </div>

        {/* Right: Specs, Measurements, Questions & 1-Click Actions */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#A8864A]">
                {saree.collection?.name || "Tanvi Collection"} • SKU {saree.sku}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  saree.inStock
                    ? "bg-[#EAF6EE] text-[#187A43]"
                    : "bg-[#F3E0D6] text-[#7B1E3A]"
                }`}
              >
                {saree.inStock ? "Ready in Stock" : "Made to Order / Ask"}
              </span>
            </div>

            <h1 className="font-serif-tanvi mt-2 text-3xl font-semibold leading-tight text-[#3B1C22] sm:text-4xl">
              {saree.title}
            </h1>

            {/* Pricing */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#7B1E3A] sm:text-4xl">
                {formatINR(saree.price, settings.currencySymbol)}
              </span>
              {saree.originalPrice && saree.originalPrice > saree.price && (
                <>
                  <span className="text-xl font-medium text-[#7A5C5F] line-through">
                    {formatINR(saree.originalPrice, settings.currencySymbol)}
                  </span>
                  <span className="rounded-full bg-[#EAF6EE] px-3 py-1 text-sm font-extrabold text-[#187A43]">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-base leading-relaxed text-[#4D2A30]">
              {saree.description}
            </p>

            {/* Primary Dual CTAs */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => addItem(cartItemPayload, true)}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full border-2 border-[#7B1E3A] bg-[#FBF3E8] px-5 text-base font-extrabold text-[#7B1E3A] transition hover:bg-[#F3E0D6]"
              >
                <ShoppingBag className="h-5 w-5" />
                <span>Add to Saree Bag</span>
              </button>

              <button
                type="button"
                onClick={handleDirectWhatsApp}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-[#187A43] px-5 text-base font-extrabold text-white shadow-md transition hover:bg-[#136336]"
              >
                <MessageCircle className="h-5 w-5" />
                <span>1-Click Order on WhatsApp</span>
              </button>
            </div>
          </div>

          {/* BIG Clear Measurements & Fabric Blueprint */}
          <div className="rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2 text-[#7B1E3A]">
              <Ruler className="h-5 w-5 text-[#A8864A]" />
              <h2 className="font-serif-tanvi text-2xl font-semibold sm:text-3xl">
                Full Measurements &amp; Fabric Details
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-[#A8864A]/35 bg-[#FBF3E8] p-3.5 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-[#7A5C5F]">
                  Saree Length
                </p>
                <p className="mt-1 font-serif-tanvi text-3xl font-bold text-[#7B1E3A]">
                  {saree.lengthMeters} m
                </p>
                <p className="text-xs font-semibold text-[#A8864A]">
                  ({Math.round(Number(saree.lengthMeters) * 39.37)} inches)
                </p>
              </div>
              <div className="rounded-xl border border-[#A8864A]/35 bg-[#FBF3E8] p-3.5 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-[#7A5C5F]">
                  Saree Width
                </p>
                <p className="mt-1 font-serif-tanvi text-3xl font-bold text-[#7B1E3A]">
                  {saree.widthMeters} m
                </p>
                <p className="text-xs font-semibold text-[#A8864A]">
                  ({Math.round(Number(saree.widthMeters) * 39.37)} inches)
                </p>
              </div>
              <div className="rounded-xl border border-[#A8864A]/35 bg-[#FBF3E8] p-3.5 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-[#7A5C5F]">
                  Blouse Piece
                </p>
                <p className="mt-1 font-serif-tanvi text-3xl font-bold text-[#7B1E3A]">
                  {saree.blouseMeters} m
                </p>
                <p className="text-xs font-semibold text-[#A8864A]">
                  ({Math.round(Number(saree.blouseMeters) * 39.37)} inches)
                </p>
              </div>
            </div>

            <dl className="mt-4 divide-y divide-[#A8864A]/20 text-sm sm:text-base">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="font-bold text-[#7A5C5F]">Fabric</dt>
                <dd className="text-right font-bold text-[#3B1C22]">{saree.fabric}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="font-bold text-[#7A5C5F]">Border &amp; Zari Work</dt>
                <dd className="text-right font-bold text-[#3B1C22]">{saree.zariWork}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="font-bold text-[#7A5C5F]">Blouse Included</dt>
                <dd className="text-right font-bold text-[#3B1C22]">{saree.blouseNote}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="font-bold text-[#7A5C5F]">Approx. Weight</dt>
                <dd className="text-right font-bold text-[#3B1C22]">{saree.weightGrams} g</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="font-bold text-[#7A5C5F]">Wash Care</dt>
                <dd className="text-right font-bold text-[#3B1C22]">{saree.careInstructions}</dd>
              </div>
            </dl>
          </div>

          {/* Ask More Questions — Guided Customer Suggestions */}
          <div className="rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2 text-[#7B1E3A]">
              <HelpCircle className="h-5 w-5 text-[#A8864A]" />
              <h2 className="font-serif-tanvi text-2xl font-semibold sm:text-3xl">
                Ask More Questions Before Buying
              </h2>
            </div>
            <p className="mt-1.5 text-sm text-[#7A5C5F] sm:text-base">
              Tap any common customer question below (or write your own), then tap <strong>Send to WhatsApp</strong>:
            </p>

            <div className="mt-4 space-y-3.5">
              {CUSTOMER_QUESTION_GROUPS.map((group) => (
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
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
                            active
                              ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                              : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22] hover:bg-[#F3E0D6]"
                          }`}
                        >
                          {active ? (
                            <Check className="h-4 w-4 text-[#D1AE6E]" />
                          ) : (
                            <Plus className="h-4 w-4 text-[#A8864A]" />
                          )}
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              rows={2}
              placeholder="Write any extra wish or question here (e.g., blouse size, urgent delivery)..."
              className="mt-4 w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 py-2.5 text-base text-[#3B1C22] placeholder:text-[#7A5C5F]/75 focus:border-[#7B1E3A] focus:outline-none"
            />

            <button
              type="button"
              onClick={handleDirectWhatsApp}
              className="mt-4 flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[#187A43] px-6 text-base font-extrabold text-white shadow-md transition hover:bg-[#136336]"
            >
              <MessageCircle className="h-5 w-5" />
              <span>
                Send Saree &amp; {selectedQuestions.length > 0 ? `${selectedQuestions.length} Question(s)` : "Order"} on WhatsApp →
              </span>
            </button>

            <div className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-[#7A5C5F]">
              <ShieldCheck className="h-4 w-4 text-[#187A43]" />
              <span>Direct WhatsApp to Tanvi Collections • Authentic boutique pieces</span>
            </div>
          </div>
        </div>
      </div>

      {/* Look from Every Angle Full Comparison Section */}
      {angleCards.length > 0 && (
        <section className="mt-14 border-t border-[#A8864A]/35 pt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#A8864A]">
                <Sparkles className="h-3.5 w-3.5" />
                Complete Visual Proof
              </span>
              <h2 className="font-serif-tanvi mt-1 text-3xl font-semibold text-[#7B1E3A] sm:text-4xl">
                Look from Every Angle
              </h2>
            </div>
            <p className="text-sm font-medium text-[#7A5C5F]">
              Front, Back, Open Pallu, Waist Pleats, Stand &amp; 10x Macro Weave
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {angleCards.map((m) => (
              <div
                key={m.id}
                className="tanvi-niche overflow-hidden rounded-2xl p-2"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-xl bg-[#F4E4D8]">
                  <img
                    src={m.url}
                    alt={`${saree.title} - ${m.label}`}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <p className="py-2.5 text-center font-serif-tanvi text-xl font-semibold text-[#3B1C22]">
                  {m.label || m.slot}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Dual Action Bar */}
      <div className="fixed inset-x-0 bottom-[60px] z-30 border-t border-[#A8864A]/40 bg-[#FBF3E8]/95 px-3 py-2.5 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => addItem(cartItemPayload, true)}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[#7B1E3A] bg-[#FFFAF3] text-sm font-extrabold text-[#7B1E3A]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Add to Bag</span>
          </button>
          <button
            type="button"
            onClick={handleDirectWhatsApp}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-full bg-[#187A43] text-sm font-extrabold text-white shadow"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp Order</span>
          </button>
        </div>
      </div>
    </div>
  );
}
