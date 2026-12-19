"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  HelpCircle,
  MessageCircle,
  Plus,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import type { SareeDTO } from "@/lib/types";
import { RealismViewer } from "./RealismViewer";
import { SareeCard } from "./SareeCard";
import { useCart } from "@/components/cart/CartProvider";
import {
  CUSTOMER_QUESTION_GROUPS,
  buildSareeAvailabilityMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";

const HIDDEN_SLOTS = new Set(["SPIN_GIF", "CLOSEUP"]);

export function SareeDetailClient({
  saree,
  relatedSarees = [],
  prevSaree = null,
  nextSaree = null,
}: {
  saree: SareeDTO;
  relatedSarees?: SareeDTO[];
  prevSaree?: { slug: string; title: string } | null;
  nextSaree?: { slug: string; title: string } | null;
}) {
  const {
    addItem,
    savedIds,
    toggleSaved,
    settings,
    sendWhatsAppOrder,
    setActiveSaree,
  } = useCart();

  // Per-saree question & custom note state
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [customMessage, setCustomMessage] = useState("");
  const [copiedShare, setCopiedShare] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [shippingOpen, setShippingOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    [CUSTOMER_QUESTION_GROUPS[0]?.category || "Blouse & Tailoring"]: true,
  });
  const [showStickyTitle, setShowStickyTitle] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [isTextareaFocused, setIsTextareaFocused] = useState(false);
  const [lightboxTriggerIdx, setLightboxTriggerIdx] = useState<number | null>(null);
  const [carouselDotIdx, setCarouselDotIdx] = useState(0);

  const titleHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const primaryCtaRef = useRef<HTMLDivElement | null>(null);
  const angleCarouselRef = useRef<HTMLDivElement | null>(null);

  const isAvailable = saree.inStock && saree.stockQty > 0;

  // Register context-aware saree with StoreShell header WhatsApp CTA
  useEffect(() => {
    setActiveSaree({
      title: saree.title,
      sku: saree.sku,
      slug: saree.slug,
      inStock: isAvailable,
    });
    return () => setActiveSaree(null);
  }, [saree.title, saree.sku, saree.slug, isAvailable, setActiveSaree]);

  useEffect(() => {
    setSelectedQuestions([]);
    setCustomMessage("");
    setCarouselDotIdx(0);
  }, [saree.id]);

  // Track view once per browser session per saree
  useEffect(() => {
    try {
      const key = `tanvi_viewed_${saree.id}`;
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // sessionStorage unavailable
    }
    fetch(`/api/sarees/${saree.id}/view`, { method: "POST" }).catch(() => {});
  }, [saree.id]);

  // Compact sticky title bar appears when main H1 scrolls above header
  useEffect(() => {
    const el = titleHeadingRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyTitle(!entry.isIntersecting && entry.boundingClientRect.top < 72);
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Sticky Bottom Purchase Bar appears after scrolling past main CTAs
  useEffect(() => {
    const el = primaryCtaRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 120);
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const frontImg =
    saree.media.find((m) => m.slot === "FRONT")?.url ||
    saree.media[0]?.url ||
    "/images/tanvi-logo.webp";

  const isSaved = savedIds.includes(saree.id);

  const cartItemPayload = {
    sareeId: saree.id,
    slug: saree.slug,
    sku: saree.sku,
    title: saree.title,
    imageUrl: frontImg,
    fabric: saree.fabric,
    lengthMeters: saree.lengthMeters,
    widthMeters: saree.widthMeters,
    blouseMeters: saree.blouseMeters,
    inStock: isAvailable,
    stockQty: saree.stockQty,
  };

  const toggleQuestion = (q: string) => {
    setSelectedQuestions((prev) =>
      prev.includes(q) ? prev.filter((item) => item !== q) : [...prev, q]
    );
  };

  const handleDirectWhatsApp = () => {
    if (!isAvailable) {
      const availUrl = buildWhatsAppUrl(
        settings.whatsappNumber,
        buildSareeAvailabilityMessage({
          title: saree.title,
          sku: saree.sku,
          slug: saree.slug,
          originUrl: typeof window !== "undefined" ? window.location.origin : "",
          soldOut: true,
        })
      );
      window.open(availUrl, "_blank", "noopener,noreferrer");
      return;
    }

    const url = sendWhatsAppOrder(
      [{ ...cartItemPayload, quantity: 1 }],
      selectedQuestions,
      customMessage
    );
    if (url) {
      setSelectedQuestions([]);
      setCustomMessage("");
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: saree.title,
          text: `Check out this saree from Tanvi Collections`,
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

  const toggleGroup = (category: string) => {
    setOpenGroups((prev) => ({ ...prev, [category]: !prev[category] }));
  };

  const angleCards = saree.media.filter(
    (m) => m.mediaType === "IMAGE" && !HIDDEN_SLOTS.has(m.slot)
  );

  const isLongDesc = (saree.description || "").length > 160;

  const handleAngleScroll = () => {
    const el = angleCarouselRef.current;
    if (!el || angleCards.length === 0) return;
    const itemWidth = el.scrollWidth / angleCards.length;
    if (itemWidth > 0) {
      const idx = Math.round(el.scrollLeft / itemWidth);
      setCarouselDotIdx(Math.max(0, Math.min(angleCards.length - 1, idx)));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-3 sm:px-6 sm:pb-20 sm:pt-5">
      {/* Compact Sticky Title Bar when H1 scrolls away */}
      {showStickyTitle && (
        <div className="m-sticky-title fixed inset-x-0 top-14 z-30 border-b border-[#A8864A]/35 bg-[#FFFAF3]/95 px-4 py-2 shadow-sm backdrop-blur-md sm:top-[73px]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-serif-tanvi text-base font-bold text-[#3B1C22] sm:text-lg">
                {saree.title}
              </p>
              <p className="truncate text-[11px] font-bold text-[#187A43]">
                {isAvailable ? "Ask price on WhatsApp" : "Sold Out"} · SKU {saree.sku}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDirectWhatsApp}
              className="m-tap inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-[#187A43] px-3.5 text-xs font-extrabold text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAvailable ? "WhatsApp" : "Ask Availability"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Desktop Top Breadcrumb Bar */}
      <div className="mb-5 hidden flex-wrap items-center justify-between gap-3 sm:flex">
        <Link
          href="/collections"
          className="m-tap inline-flex items-center gap-2 rounded-full border border-[#A8864A]/45 bg-[#FFFAF3] px-4 py-2 text-sm font-bold text-[#3B1C22] transition hover:bg-[#F3E0D6]"
        >
          <ArrowLeft className="h-4 w-4 text-[#7B1E3A]" aria-hidden="true" />
          <span>Back to All Collections</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="m-tap inline-flex items-center gap-1.5 rounded-full border border-[#A8864A]/45 bg-[#FFFAF3] px-4 py-2 text-sm font-bold text-[#3B1C22] transition hover:bg-[#F3E0D6]"
          >
            <Share2 className="h-4 w-4 text-[#7B1E3A]" aria-hidden="true" />
            <span>{copiedShare ? "Link Copied!" : "Share"}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleSaved(saree.id)}
            className="m-tap inline-flex items-center gap-1.5 rounded-full border border-[#A8864A]/45 bg-[#FFFAF3] px-4 py-2 text-sm font-bold text-[#7B1E3A] transition hover:bg-[#F3E0D6]"
          >
            <Heart
              className={`h-4 w-4 ${isSaved ? "fill-[#7B1E3A]" : ""}`}
              aria-hidden="true"
            />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Sticky Detail Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Left: Studio Photos & Video */}
        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <RealismViewer
            title={saree.title}
            media={saree.media}
            isSaved={isSaved}
            onToggleSave={() => toggleSaved(saree.id)}
            onShare={handleShare}
            copiedShare={copiedShare}
            lightboxIdxExternal={lightboxTriggerIdx}
            onCloseLightboxExternal={() => setLightboxTriggerIdx(null)}
          />
        </div>

        {/* Right: Product Info, Measurements, Shipping & Questions */}
        <div className="space-y-6 lg:col-span-6">
          {/* Product Info Block */}
          <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-4 shadow-sm sm:p-6">
            <p className="truncate text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D602B] sm:text-xs">
              {saree.collection?.name || "Tanvi Collection"}
            </p>

            <h1
              ref={titleHeadingRef}
              className="m-balance font-serif-tanvi mt-1.5 text-[25px] font-semibold leading-tight text-[#3B1C22] sm:mt-2 sm:text-4xl"
            >
              {saree.title}
            </h1>

            {/* SKU + Stock Pill */}
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-[#5F4347]">
                SKU {saree.sku}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${
                  isAvailable
                    ? "bg-[#EAF6EE] text-[#145A32]"
                    : "bg-[#F3E0D6] text-[#7B1E3A]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isAvailable ? "bg-[#187A43]" : "bg-[#7B1E3A]"
                  }`}
                />
                {isAvailable ? "Ready in Stock" : "Sold Out"}
              </span>
            </div>

            {/* Pricing Prompt Banner (No prices displayed) */}
            <div className="mt-3.5 inline-flex items-center gap-2 rounded-xl border border-[#187A43]/25 bg-[#EAF6EE] px-3.5 py-2 text-sm font-extrabold text-[#145A32] sm:mt-4 sm:text-base">
              <MessageCircle className="h-4 w-4 shrink-0 text-[#187A43]" aria-hidden="true" />
              <span>
                {isAvailable
                  ? "Ask price on WhatsApp — reply within minutes"
                  : "Sold Out · Ask on WhatsApp for restock or similar pieces"}
              </span>
            </div>

            {/* Description with Read More on Mobile */}
            <div className="mt-3.5 sm:mt-4">
              <p
                className={`text-[14.5px] leading-[1.55] text-[#4D2A30] sm:text-base sm:leading-relaxed ${
                  !descExpanded ? "line-clamp-4 sm:line-clamp-none" : ""
                }`}
              >
                {saree.description}
              </p>
              {isLongDesc && (
                <button
                  type="button"
                  onClick={() => setDescExpanded((v) => !v)}
                  className="mt-1 min-h-[36px] text-xs font-bold text-[#7B1E3A] underline underline-offset-4 sm:hidden"
                >
                  {descExpanded ? "Show less" : "Read more"}
                </button>
              )}
            </div>

            {/* Primary CTA Pair */}
            <div
              ref={primaryCtaRef}
              className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-6 sm:grid-cols-2 sm:gap-3"
            >
              <button
                type="button"
                onClick={handleDirectWhatsApp}
                className="m-tap inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#187A43] px-5 text-[15px] font-extrabold text-white shadow-sm hover:bg-[#136336] sm:order-2 sm:min-h-[54px] sm:text-base"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>
                  {isAvailable
                    ? "Ask Price & Order on WhatsApp"
                    : "Ask availability on WhatsApp"}
                </span>
              </button>

              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => addItem(cartItemPayload, false)}
                className="m-tap inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border-2 border-[#7B1E3A] bg-[#FBF3E8] px-5 text-[15px] font-extrabold text-[#7B1E3A] hover:bg-[#F3E0D6] disabled:cursor-not-allowed disabled:border-[#5F4347]/30 disabled:text-[#5F4347]/60 sm:order-1 sm:min-h-[54px] sm:text-base"
              >
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                <span>{isAvailable ? "Add to Saree Bag" : "Sold Out"}</span>
              </button>
            </div>
          </div>

          {/* Measurements & Fabric Blueprint */}
          <div className="rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] p-4 shadow-sm sm:p-6">
            <div className="flex items-center gap-2 text-[#7B1E3A]">
              <Ruler className="h-5 w-5 text-[#7D602B]" aria-hidden="true" />
              <h2 className="font-serif-tanvi text-[22px] font-semibold sm:text-3xl">
                Measurements &amp; Fabric Details
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
              {[
                { label: "Length", value: saree.lengthMeters },
                { label: "Width", value: saree.widthMeters },
                { label: "Blouse", value: saree.blouseMeters },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#A8864A]/35 bg-[#FBF3E8] px-2 py-3 text-center sm:p-3.5"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5F4347] sm:text-xs">
                    {stat.label}
                  </p>
                  <p className="mt-1 whitespace-nowrap font-serif-tanvi text-[21px] font-bold leading-none tabular-nums text-[#7B1E3A] sm:text-3xl">
                    {stat.value} m
                  </p>
                  <p className="mt-1 text-xs font-semibold tabular-nums text-[#7D602B]">
                    {Math.round(stat.value * 39.37)} in
                  </p>
                </div>
              ))}
            </div>

            <dl className="mt-4 divide-y divide-[#A8864A]/20 text-[14px] sm:text-base">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="shrink-0 font-bold text-[#5F4347]">Fabric</dt>
                <dd className="text-right font-bold text-[#3B1C22]">{saree.fabric}</dd>
              </div>
              <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="shrink-0 font-bold text-[#5F4347]">
                  Border &amp; Zari Work
                </dt>
                <dd className="font-bold text-[#3B1C22] sm:text-right">
                  {saree.zariWork}
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                <dt className="shrink-0 font-bold text-[#5F4347]">Blouse Included</dt>
                <dd className="font-bold text-[#3B1C22] sm:text-right">
                  {saree.blouseNote}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="shrink-0 font-bold text-[#5F4347]">Approx. Weight</dt>
                <dd className="text-right font-bold tabular-nums text-[#3B1C22]">
                  {saree.weightGrams} g
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="shrink-0 font-bold text-[#5F4347]">Wash Care</dt>
                <dd className="text-right font-bold text-[#3B1C22]">
                  {saree.careInstructions}
                </dd>
              </div>
            </dl>
          </div>

          {/* Shipping, Returns & Payment Accordion (Admin-Editable) */}
          <div
            id="shipping-returns"
            className="rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] shadow-sm"
          >
            <button
              type="button"
              onClick={() => setShippingOpen((v) => !v)}
              aria-expanded={shippingOpen}
              className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left sm:px-6"
            >
              <span className="flex items-center gap-2 font-serif-tanvi text-[20px] font-semibold text-[#7B1E3A] sm:text-2xl">
                <Truck className="h-5 w-5 text-[#7D602B]" aria-hidden="true" />
                Shipping, Returns &amp; Payment
              </span>
              <ChevronDown
                className={`h-5 w-5 text-[#5F4347] transition-transform duration-200 ${
                  shippingOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {shippingOpen && (
              <div className="space-y-4 border-t border-[#A8864A]/25 px-4 py-4 text-sm text-[#3B1C22] sm:px-6">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#7D602B]">
                    Shipping &amp; Pickup
                  </p>
                  <p className="mt-1 leading-relaxed text-[#4D2A30]">
                    {settings.shippingInfo}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#7D602B]">
                    Returns &amp; Exchange
                  </p>
                  <p className="mt-1 leading-relaxed text-[#4D2A30]">
                    {settings.returnsInfo}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#7D602B]">
                    Payments
                  </p>
                  <p className="mt-1 leading-relaxed text-[#4D2A30]">
                    {settings.paymentInfo}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Ask More Questions — Collapsible Accordion Groups */}
          <div className="rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] p-4 shadow-sm sm:p-6">
            <div className="flex items-center gap-2 text-[#7B1E3A]">
              <HelpCircle className="h-5 w-5 text-[#7D602B]" aria-hidden="true" />
              <h2 className="font-serif-tanvi text-[22px] font-semibold sm:text-3xl">
                Ask More Questions Before Buying
              </h2>
            </div>
            <p className="mt-1.5 text-sm text-[#5F4347] sm:text-base">
              Tap any common customer question below (or write your own), then tap Send:
            </p>

            <div className="mt-4 divide-y divide-[#A8864A]/25 rounded-xl border border-[#A8864A]/35 bg-[#FBF3E8]/60">
              {CUSTOMER_QUESTION_GROUPS.map((group) => {
                const isOpen = Boolean(openGroups[group.category]);
                const selectedInGroup = group.items.filter((i) =>
                  selectedQuestions.includes(i.question)
                ).length;

                return (
                  <div key={group.category}>
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.category)}
                      aria-expanded={isOpen}
                      className="flex min-h-[48px] w-full items-center justify-between gap-3 px-3.5 py-2 text-left"
                    >
                      <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#7B1E3A]">
                        {group.category}
                      </span>
                      <span className="flex items-center gap-2">
                        {selectedInGroup > 0 && (
                          <span className="rounded-full bg-[#7B1E3A] px-2 py-0.5 text-[11px] font-bold tabular-nums text-[#FBF3E8]">
                            {selectedInGroup}
                          </span>
                        )}
                        <ChevronDown
                          className={`h-4 w-4 text-[#5F4347] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="flex flex-wrap gap-2 px-3.5 pb-3.5 pt-1">
                        {group.items.map((item) => {
                          const active = selectedQuestions.includes(item.question);
                          return (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => toggleQuestion(item.question)}
                              aria-pressed={active}
                              className={`m-tap inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-left text-sm font-semibold ${
                                active
                                  ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                                  : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
                              }`}
                            >
                              {active ? (
                                <Check
                                  className="h-4 w-4 shrink-0 text-[#D1AE6E]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Plus
                                  className="h-4 w-4 shrink-0 text-[#7D602B]"
                                  aria-hidden="true"
                                />
                              )}
                              <span>{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              onFocus={(e) => {
                setIsTextareaFocused(true);
                e.currentTarget.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
              }}
              onBlur={() => setIsTextareaFocused(false)}
              rows={3}
              aria-label="Write any extra wish or question"
              placeholder="Write any extra wish or question here (e.g., blouse size, urgent delivery)..."
              className="mt-4 min-h-[96px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 py-3 text-base text-[#3B1C22] placeholder:text-[#5F4347]/75 focus:border-[#7B1E3A] focus:outline-none"
            />

            <button
              type="button"
              onClick={handleDirectWhatsApp}
              className="m-tap mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#187A43] px-4 text-[13.5px] font-extrabold text-white shadow-sm hover:bg-[#136336] min-[375px]:text-[14.5px] sm:px-6 sm:text-base"
            >
              <MessageCircle className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
              <span className="whitespace-nowrap">
                {!isAvailable
                  ? "Ask availability on WhatsApp →"
                  : selectedQuestions.length > 0
                  ? `Send ${selectedQuestions.length} ${
                      selectedQuestions.length === 1 ? "Question" : "Questions"
                    } on WhatsApp →`
                  : "Ask Price & Order on WhatsApp →"}
              </span>
            </button>

            <div className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-[#5F4347]">
              <ShieldCheck className="h-4 w-4 text-[#187A43]" aria-hidden="true" />
              <span>
                Direct WhatsApp to Tanvi Collections · Authentic boutique pieces
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Look from Every Angle */}
      {angleCards.length > 0 && (
        <section className="mt-8 border-t border-[#A8864A]/35 pt-7 sm:mt-14 sm:pt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2 sm:mb-6">
            <div>
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7D602B] sm:text-xs">
                Complete Visual Proof
              </span>
              <h2 className="m-balance font-serif-tanvi mt-2 text-[22px] font-semibold text-[#7B1E3A] sm:mt-1 sm:text-4xl">
                Look from Every Angle
              </h2>
            </div>
            <p className="text-sm font-medium text-[#5F4347]">
              Tap any angle to zoom fullscreen
            </p>
          </div>

          <div
            ref={angleCarouselRef}
            onScroll={handleAngleScroll}
            className="m-no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:hidden"
          >
            {angleCards.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLightboxTriggerIdx(idx)}
                aria-label={`Open fullscreen ${m.label || m.slot}`}
                className="tanvi-niche m-tap w-[84vw] max-w-[330px] shrink-0 snap-center overflow-hidden rounded-2xl p-2 text-left"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#F4E4D8]">
                  <Image
                    src={m.url}
                    alt={`${m.label || m.slot} - ${saree.title}`}
                    fill
                    loading="lazy"
                    sizes="84vw"
                    className="object-cover object-top"
                  />
                </div>
                <p className="py-2 text-center font-serif-tanvi text-lg italic font-semibold text-[#3B1C22]">
                  {m.label || m.slot}
                </p>
              </button>
            ))}
          </div>

          {angleCards.length > 1 && (
            <div className="mt-2 flex justify-center gap-1.5 sm:hidden" aria-hidden="true">
              {angleCards.map((m, idx) => (
                <span
                  key={m.id}
                  className={`h-2 rounded-full transition-all ${
                    carouselDotIdx === idx
                      ? "w-5 bg-[#7B1E3A]"
                      : "w-2 bg-[#A8864A]/45"
                  }`}
                />
              ))}
            </div>
          )}

          <div className="hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
            {angleCards.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setLightboxTriggerIdx(idx)}
                aria-label={`Open fullscreen ${m.label || m.slot}`}
                className="tanvi-niche m-hover-card overflow-hidden rounded-2xl p-2 text-left"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#F4E4D8]">
                  <Image
                    src={m.url}
                    alt={`${m.label || m.slot} - ${saree.title}`}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 46vw, 31vw"
                    className="object-cover object-top"
                  />
                </div>
                <p className="py-2.5 text-center font-serif-tanvi text-xl font-semibold text-[#3B1C22]">
                  {m.label || m.slot}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Prev / Next Saree Navigation */}
      {(prevSaree || nextSaree) && (
        <nav
          aria-label="Browse neighboring sarees"
          className="mt-8 grid grid-cols-2 gap-3 border-t border-[#A8864A]/35 pt-6 sm:mt-12"
        >
          {prevSaree ? (
            <Link
              href={`/saree/${prevSaree.slug}`}
              className="m-tap flex min-h-[56px] items-center gap-2 rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] px-3.5 py-2.5 text-left hover:bg-[#F3E0D6]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-[#7B1E3A]" aria-hidden="true" />
              <div className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#7D602B]">
                  Previous Saree
                </span>
                <span className="block truncate font-serif-tanvi text-base font-semibold text-[#3B1C22]">
                  {prevSaree.title}
                </span>
              </div>
            </Link>
          ) : (
            <div />
          )}

          {nextSaree && (
            <Link
              href={`/saree/${nextSaree.slug}`}
              className="m-tap flex min-h-[56px] items-center justify-end gap-2 rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] px-3.5 py-2.5 text-right hover:bg-[#F3E0D6]"
            >
              <div className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#7D602B]">
                  Next Saree
                </span>
                <span className="block truncate font-serif-tanvi text-base font-semibold text-[#3B1C22]">
                  {nextSaree.title}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#7B1E3A]" aria-hidden="true" />
            </Link>
          )}
        </nav>
      )}

      {/* You May Also Like Carousel */}
      {relatedSarees.length > 0 && (
        <section className="mt-8 border-t border-[#A8864A]/35 pt-7 sm:mt-12 sm:pt-10">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <span className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7D602B] sm:text-xs">
                More from Tanvi Collections
              </span>
              <h2 className="font-serif-tanvi mt-1 text-[22px] font-semibold text-[#7B1E3A] sm:text-3xl">
                You May Also Like
              </h2>
            </div>
            <Link
              href="/collections"
              className="text-sm font-bold text-[#7B1E3A] underline underline-offset-4"
            >
              View All
            </Link>
          </div>

          <div className="m-no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {relatedSarees.map((rel) => (
              <div key={rel.id} className="w-[68vw] max-w-[260px] shrink-0 snap-start sm:w-auto sm:max-w-none">
                <SareeCard saree={rel} mobileCols={2} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Bar */}
      {showStickyBar && !isTextareaFocused && (
        <div
          role="region"
          aria-label="Quick enquiry bar"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[#A8864A]/45 bg-[#FBF3E8]/98 px-3 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 shadow-[0_-6px_20px_rgba(59,28,34,0.1)] backdrop-blur-md md:hidden"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold leading-none text-[#7B1E3A]">
                {isAvailable ? "Ask price on WhatsApp" : "Sold Out"}
              </p>
              <p className="mt-1 truncate text-[11px] font-semibold text-[#5F4347]">
                {saree.lengthMeters}m + {saree.blouseMeters}m Blouse
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {isAvailable && (
                <button
                  type="button"
                  onClick={() => addItem(cartItemPayload, false)}
                  className="m-tap flex min-h-[44px] items-center justify-center rounded-full border border-[#7B1E3A] bg-[#FFFAF3] px-3.5 text-xs font-extrabold text-[#7B1E3A]"
                >
                  Add to Bag
                </button>
              )}
              <button
                type="button"
                onClick={handleDirectWhatsApp}
                aria-label={isAvailable ? "Ask price via WhatsApp" : "Ask availability on WhatsApp"}
                className="m-tap flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#187A43] px-4 text-xs font-extrabold text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{isAvailable ? "WhatsApp" : "Ask Availability"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
