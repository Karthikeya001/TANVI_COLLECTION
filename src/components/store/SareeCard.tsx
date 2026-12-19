"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart, Layers, Play, RotateCw, ShoppingBag } from "lucide-react";
import type { SareeDTO } from "@/lib/types";
import { useCart } from "@/components/cart/CartProvider";
import { formatINR } from "@/lib/whatsapp";

export function SareeCard({ saree }: { saree: SareeDTO }) {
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

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] shadow-[0_14px_34px_rgba(59,28,34,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_48px_rgba(123,30,58,0.16)]">
      {/* Image Showcase */}
      <Link
        href={`/saree/${saree.slug}`}
        className="tanvi-niche relative block aspect-[3/4] overflow-hidden p-2"
      >
        <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#F4E4D8]">
          <img
            src={frontImg}
            alt={saree.title}
            className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.03]"
          />
          {backImg && (
            <img
              src={backImg}
              alt={`${saree.title} back view`}
              className="absolute inset-0 h-full w-full object-cover object-top opacity-0 transition duration-500 group-hover:opacity-100"
            />
          )}

          {/* Top Left Realism Badges */}
          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
            {hasSpin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#3B1C22]/85 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FBF3E8] backdrop-blur-sm">
                <RotateCw className="h-3 w-3 text-[#D1AE6E]" />
                360°
              </span>
            )}
            {hasVideo && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#7B1E3A]/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FBF3E8] backdrop-blur-sm">
                <Play className="h-3 w-3 fill-current" />
                Video
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF3E8]/92 px-2.5 py-1 text-[11px] font-bold text-[#3B1C22] shadow-sm">
              <Layers className="h-3 w-3 text-[#A8864A]" />
              {angleCount} Looks
            </span>
          </div>

          {/* Wishlist Heart */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleSaved(saree.id);
            }}
            aria-label={isSaved ? "Remove from saved" : "Save saree"}
            className="absolute right-2.5 top-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-[#FBF3E8]/92 text-[#7B1E3A] shadow-md transition hover:scale-105"
          >
            <Heart
              className={`h-5 w-5 ${isSaved ? "fill-[#7B1E3A] text-[#7B1E3A]" : ""}`}
            />
          </button>

          {/* Stock Badge */}
          {!saree.inStock && (
            <div className="absolute inset-x-0 bottom-0 bg-[#3B1C22]/85 py-2 text-center text-xs font-bold uppercase tracking-widest text-[#FBF3E8]">
              Sold Out • Ask for Restock
            </div>
          )}
        </div>
      </Link>

      {/* Card Body — Big, Clear & Easy to Read */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#A8864A]">
            <span className="truncate">{saree.collection?.name || saree.fabric}</span>
            <span className="shrink-0 text-[#7A5C5F]">{saree.sku}</span>
          </div>

          <Link href={`/saree/${saree.slug}`}>
            <h3 className="font-serif-tanvi mt-1.5 text-2xl font-semibold leading-snug text-[#3B1C22] transition group-hover:text-[#7B1E3A]">
              {saree.title}
            </h3>
          </Link>

          <p className="mt-1.5 text-sm font-medium text-[#7A5C5F]">
            {saree.fabric} • {saree.lengthMeters}m + {saree.blouseMeters}m Blouse
          </p>
        </div>

        <div className="mt-4">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className="text-2xl font-extrabold text-[#7B1E3A]">
              {formatINR(saree.price, settings.currencySymbol)}
            </span>
            {saree.originalPrice && saree.originalPrice > saree.price && (
              <>
                <span className="text-base font-medium text-[#7A5C5F] line-through">
                  {formatINR(saree.originalPrice, settings.currencySymbol)}
                </span>
                <span className="rounded-full bg-[#EAF6EE] px-2.5 py-0.5 text-xs font-extrabold text-[#187A43]">
                  {discountPct}% OFF
                </span>
              </>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              href={`/saree/${saree.slug}`}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border border-[#7B1E3A] bg-[#FBF3E8] px-3 text-sm font-bold text-[#7B1E3A] transition hover:bg-[#F3E0D6]"
            >
              <Eye className="h-4 w-4" />
              <span>See All Looks</span>
            </Link>

            <button
              type="button"
              onClick={handleAddToCart}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full bg-[#7B1E3A] px-3 text-sm font-bold text-[#FBF3E8] shadow-sm transition hover:bg-[#5A0F26]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Bag</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
