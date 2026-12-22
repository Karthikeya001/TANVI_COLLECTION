"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Heart, Layers, MessageCircle, Play, ShoppingBag } from "lucide-react";
import type { SareeDTO } from "@/lib/types";
import { useCart } from "@/components/cart/CartProvider";

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

export function SareeCard({
  saree,
  mobileCols = 2,
  priority = false,
}: {
  saree: SareeDTO;
  mobileCols?: 1 | 2;
  priority?: boolean;
}) {
  const { addItem, savedIds, toggleSaved, submitWhatsAppEnquiry } = useCart();
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setCanHover(mq.matches);
    const handler = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const frontImg =
    saree.media.find((m) => m.slot === "FRONT")?.url ||
    saree.media[0]?.url ||
    "/images/tanvi-logo.webp";
  const backImg = saree.media.find((m) => m.slot === "BACK")?.url;
  const hasVideo = saree.media.some((m) => m.slot === "VIDEO");
  const angleCount =
    saree.angleCount ?? saree.media.filter((m) => m.mediaType === "IMAGE").length;

  const isSaved = savedIds.includes(saree.id);
  const isAvailable = saree.inStock && saree.stockQty > 0;
  const isFewLeft = isAvailable && saree.stockQty <= 1;
  const isNew =
    Boolean(saree.createdAt) &&
    Date.now() - new Date(saree.createdAt!).getTime() <= FOURTEEN_DAYS_MS;

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addItem(
      {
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
      },
      false
    );
  };

  const handleAskAvailability = () => {
    void submitWhatsAppEnquiry({
      type: "availability",
      items: [
        {
          sareeId: saree.id,
          slug: saree.slug,
          sku: saree.sku,
          title: saree.title,
          imageUrl: frontImg,
          fabric: saree.fabric,
          lengthMeters: saree.lengthMeters,
          widthMeters: saree.widthMeters,
          blouseMeters: saree.blouseMeters,
          quantity: 1,
          inStock: false,
          stockQty: saree.stockQty,
        },
      ],
      source: "card",
    });
  };

  const isCompactTwoCol = mobileCols === 2;

  return (
    <article className="m-card-shadow m-hover-card group relative flex flex-col overflow-hidden rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] sm:shadow-[0_14px_34px_rgba(59,28,34,0.08)]">
      {/* Image Showcase */}
      <div className="tanvi-niche relative aspect-[4/5] overflow-hidden p-1.5 sm:aspect-[3/4] sm:p-2">
        <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#F4E4D8]">
          <Image
            src={frontImg}
            alt={`Front Drape - ${saree.title}`}
            fill
            priority={priority}
            loading={priority ? "eager" : "lazy"}
            sizes="(max-width: 640px) 47vw, (max-width: 1024px) 46vw, 31vw"
            className={`object-cover object-top transition duration-700 group-hover:scale-[1.03] ${
              !isAvailable ? "opacity-75 grayscale-[25%]" : ""
            }`}
          />
          {canHover && backImg && (
            <Image
              src={backImg}
              alt=""
              aria-hidden="true"
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 46vw, 31vw"
              className="object-cover object-top opacity-0 transition duration-500 group-hover:opacity-100"
            />
          )}

          {/* Top-Left Fresh / Stock Badges */}
          <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1 sm:hidden">
            {isNew && (
              <span className="rounded-full bg-[#7B1E3A] px-2 py-0.5 text-[11px] font-extrabold text-[#FBF3E8] shadow-sm">
                New
              </span>
            )}
            {isFewLeft && (
              <span className="rounded-full bg-[#FBF3E8]/95 px-2 py-0.5 text-[11px] font-extrabold text-[#7B1E3A] shadow-sm">
                Few left
              </span>
            )}
          </div>

          {/* Realism Badges */}
          <div className="pointer-events-none absolute bottom-2 left-2 right-2 flex flex-wrap gap-1 sm:bottom-auto sm:left-2.5 sm:right-14 sm:top-2.5 sm:gap-1.5">
            {isNew && (
              <span className="hidden rounded-full bg-[#7B1E3A] px-2.5 py-1 text-[11px] font-extrabold text-[#FBF3E8] shadow-sm sm:inline-flex">
                New
              </span>
            )}
            {isFewLeft && (
              <span className="hidden rounded-full bg-[#FBF3E8]/95 px-2.5 py-1 text-[11px] font-extrabold text-[#7B1E3A] shadow-sm sm:inline-flex">
                Few left
              </span>
            )}
            {hasVideo && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#7B1E3A]/90 px-2 py-0.5 text-[11px] font-bold text-[#FBF3E8] backdrop-blur-sm sm:px-2.5 sm:py-1">
                <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                Video
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF3E8]/92 px-2 py-0.5 text-[11px] font-bold text-[#3B1C22] shadow-sm sm:px-2.5 sm:py-1">
              <Layers className="h-3 w-3 text-[#7D602B]" aria-hidden="true" />
              {angleCount} Looks
            </span>
          </div>

          {/* Wishlist Heart */}
          <button
            type="button"
            onClick={() => toggleSaved(saree.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${saree.title} from saved` : `Save ${saree.title}`}
            className="m-tap absolute right-1.5 top-1.5 z-20 flex h-11 w-11 items-center justify-center rounded-full sm:right-2 sm:top-2"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-full shadow-sm transition-colors ${
                isSaved
                  ? "bg-[#7B1E3A] text-[#FBF3E8]"
                  : "bg-white/90 text-[#7B1E3A]"
              }`}
            >
              <Heart
                className={`h-5 w-5 ${isSaved ? "fill-current" : ""}`}
                aria-hidden="true"
              />
            </span>
          </button>

          {/* Sold Out Ribbon */}
          {!isAvailable && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#3B1C22]/90 py-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-[#FBF3E8]">
              Sold Out
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
        <div>
          <p className="truncate text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D602B] sm:text-xs">
            {saree.collection?.name || saree.fabric}
          </p>

          <h3
            className={`font-serif-tanvi mt-1 font-semibold leading-snug text-[#3B1C22] transition group-hover:text-[#7B1E3A] sm:mt-1.5 sm:text-2xl ${
              isCompactTwoCol ? "line-clamp-2 text-[17px]" : "line-clamp-2 text-xl"
            }`}
          >
            <Link
              href={`/saree/${saree.slug}`}
              className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none"
            >
              {saree.title}
            </Link>
          </h3>

          <p className="mt-1 line-clamp-1 text-[12px] font-medium text-[#5F4347] sm:mt-1.5 sm:text-sm">
            {saree.fabric}, {saree.lengthMeters}m + {saree.blouseMeters}m Blouse
          </p>
        </div>

        <div className="mt-3 sm:mt-4">
          <p className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#187A43] sm:text-base">
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isAvailable ? "Ask price on WhatsApp" : "Sold Out"}</span>
          </p>

          <p className="mt-0.5 text-[11px] font-semibold text-[#5F4347] sm:text-xs">
            SKU {saree.sku}
          </p>

          <div
            className={`mt-3 sm:mt-4 sm:grid sm:grid-cols-2 sm:gap-2.5 ${
              isCompactTwoCol ? "flex flex-col gap-1" : "grid grid-cols-2 gap-2.5"
            }`}
          >
            {isAvailable ? (
              <button
                type="button"
                onClick={handleAddToCart}
                className={`m-tap relative z-20 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#7B1E3A] px-3 text-[14px] font-bold text-[#FBF3E8] hover:bg-[#5A0F26] sm:order-2 sm:min-h-[46px] ${
                  isCompactTwoCol ? "w-full" : "order-2"
                }`}
              >
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add to Bag</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAskAvailability}
                className={`m-tap relative z-20 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#187A43] px-3 text-center text-[12px] font-bold text-white hover:bg-[#136336] sm:order-2 sm:min-h-[46px] sm:text-[13px] ${
                  isCompactTwoCol ? "w-full" : "order-2"
                }`}
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Ask availability on WhatsApp</span>
              </button>
            )}

            <span
              aria-hidden="true"
              className={`m-tap inline-flex min-h-[44px] items-center justify-center gap-1.5 text-[13px] font-bold text-[#7B1E3A] sm:order-1 sm:min-h-[46px] sm:rounded-full sm:border sm:border-[#7B1E3A] sm:bg-[#FBF3E8] sm:px-3 sm:text-sm sm:group-hover:bg-[#F3E0D6] ${
                isCompactTwoCol
                  ? "w-full underline underline-offset-4 sm:no-underline"
                  : "order-1 rounded-full border border-[#7B1E3A] bg-[#FBF3E8] px-3 text-sm group-hover:bg-[#F3E0D6]"
              }`}
            >
              <Eye className="hidden h-4 w-4 shrink-0 sm:inline" aria-hidden="true" />
              <span>See All Looks</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
