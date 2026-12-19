"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart, Layers, Play, RotateCw, ShoppingBag } from "lucide-react";
import type { SareeDTO } from "@/lib/types";
import { useCart } from "@/components/cart/CartProvider";
import { formatINR } from "@/lib/whatsapp";

export function SareeCard({
  saree,
  mobileCols = 2,
}: {
  saree: SareeDTO;
  mobileCols?: 1 | 2;
}) {
  const { addItem, savedIds, toggleSaved, settings } = useCart();

  const frontImg =
    saree.media.find((m) => m.slot === "FRONT")?.url ||
    saree.media[0]?.url ||
    "/images/tanvi-logo.webp";
  const backImg = saree.media.find((m) => m.slot === "BACK")?.url;
  const hasVideo = saree.media.some((m) => m.slot === "VIDEO");
  const hasSpin = saree.media.some((m) => m.slot === "SPIN_GIF");
  const angleCount = saree.media.filter((m) => m.mediaType === "IMAGE").length;

  const isSaved = savedIds.includes(saree.id);
  const discountPct =
    saree.originalPrice && saree.originalPrice > saree.price
      ? Math.round(((saree.originalPrice - saree.price) / saree.originalPrice) * 100)
      : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(
      {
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
      },
      true
    );
  };

  const isCompactTwoCol = mobileCols === 2;

  return (
    <article className="m-card-shadow m-hover-card group flex flex-col overflow-hidden rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] sm:shadow-[0_14px_34px_rgba(59,28,34,0.08)]">
      {/* Image Showcase: 4/5 on mobile, 3/4 on desktop */}
      <Link
        href={`/saree/${saree.slug}`}
        aria-label={`Inspect ${saree.title}`}
        className="tanvi-niche relative block aspect-[4/5] overflow-hidden p-1.5 sm:aspect-[3/4] sm:p-2"
      >
        <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#F4E4D8]">
          <img
            src={frontImg}
            alt={`Front Drape - ${saree.title}`}
            className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.03]"
          />
          {backImg && (
            <img
              src={backImg}
              alt={`Back Drape - ${saree.title}`}
              className="absolute inset-0 hidden h-full w-full object-cover object-top opacity-0 transition duration-500 group-hover:opacity-100 sm:block"
            />
          )}

          {/* Realism Badges: bottom-left on phones so top-right Heart never overlaps at 320px, top-left on sm+ */}
          <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1 sm:bottom-auto sm:left-2.5 sm:right-14 sm:top-2.5 sm:gap-1.5">
            {hasSpin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#3B1C22]/85 px-2 py-0.5 text-[11px] font-bold text-[#FBF3E8] backdrop-blur-sm sm:px-2.5 sm:py-1">
                <RotateCw className="h-3 w-3 text-[#D1AE6E]" aria-hidden="true" />
                360°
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

          {/* Wishlist Heart: 40x40 visual button inside 44x44 tap target */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleSaved(saree.id);
            }}
            aria-label={isSaved ? `Remove ${saree.title} from saved` : `Save ${saree.title}`}
            className="m-tap absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-full sm:right-2 sm:top-2"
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

          {/* Stock Badge */}
          {!saree.inStock && (
            <div className="absolute inset-x-0 bottom-0 bg-[#3B1C22]/88 py-1.5 text-center text-[11px] font-bold text-[#FBF3E8]">
              Sold Out · Ask for Restock
            </div>
          )}
        </div>
      </Link>

      {/* Card Body — Ordered: Category -> Title -> Fabric -> Price -> SKU -> Buttons */}
      <div className="flex flex-1 flex-col justify-between p-3 sm:p-5">
        <div>
          <p className="truncate text-[11px] font-bold uppercase tracking-[0.08em] text-[#7D602B] sm:text-xs">
            {saree.collection?.name || saree.fabric}
          </p>

          <Link href={`/saree/${saree.slug}`}>
            <h3
              className={`font-serif-tanvi mt-1 font-semibold leading-snug text-[#3B1C22] transition group-hover:text-[#7B1E3A] sm:mt-1.5 sm:text-2xl ${
                isCompactTwoCol ? "line-clamp-2 text-[17px]" : "line-clamp-2 text-xl"
              }`}
            >
              {saree.title}
            </h3>
          </Link>

          <p className="mt-1 line-clamp-1 text-[12px] font-medium text-[#5F4347] sm:mt-1.5 sm:text-sm">
            {saree.fabric}, {saree.lengthMeters}m + {saree.blouseMeters}m Blouse
          </p>
        </div>

        <div className="mt-3 sm:mt-4">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums">
            <span className="text-lg font-extrabold text-[#7B1E3A] sm:text-2xl">
              {formatINR(saree.price, settings.currencySymbol)}
            </span>
            {saree.originalPrice && saree.originalPrice > saree.price && (
              <>
                <span className="text-xs font-medium text-[#5F4347] line-through sm:text-base">
                  {formatINR(saree.originalPrice, settings.currencySymbol)}
                </span>
                <span className="rounded-full bg-[#EAF6EE] px-2 py-0.5 text-[11px] font-extrabold text-[#145A32] sm:px-2.5 sm:text-xs">
                  {discountPct}% OFF
                </span>
              </>
            )}
          </div>

          <p className="mt-0.5 text-[11px] font-semibold text-[#5F4347] sm:text-xs">
            SKU {saree.sku}
          </p>

          {/* Buttons: 2-col compact (Add to Bag primary + See All Looks link) vs 1-col / desktop side-by-side */}
          <div
            className={`mt-3 sm:mt-4 sm:grid sm:grid-cols-2 sm:gap-2.5 ${
              isCompactTwoCol ? "flex flex-col gap-1" : "grid grid-cols-2 gap-2.5"
            }`}
          >
            <button
              type="button"
              onClick={handleAddToCart}
              className={`m-tap inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#7B1E3A] px-3 text-[14px] font-bold text-[#FBF3E8] hover:bg-[#5A0F26] sm:order-2 sm:min-h-[46px] ${
                isCompactTwoCol ? "w-full" : "order-2"
              }`}
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add to Bag</span>
            </button>

            <Link
              href={`/saree/${saree.slug}`}
              className={`m-tap inline-flex min-h-[44px] items-center justify-center gap-1.5 text-[13px] font-bold text-[#7B1E3A] sm:order-1 sm:min-h-[46px] sm:rounded-full sm:border sm:border-[#7B1E3A] sm:bg-[#FBF3E8] sm:px-3 sm:text-sm sm:hover:bg-[#F3E0D6] ${
                isCompactTwoCol
                  ? "w-full underline underline-offset-4 sm:no-underline"
                  : "order-1 rounded-full border border-[#7B1E3A] bg-[#FBF3E8] px-3 text-sm hover:bg-[#F3E0D6]"
              }`}
            >
              <Eye className="hidden h-4 w-4 shrink-0 sm:inline" aria-hidden="true" />
              <span>See All Looks</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
