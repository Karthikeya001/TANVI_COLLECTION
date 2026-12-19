"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Heart,
  LayoutGrid,
  RotateCw,
  Rows2,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import type { CollectionDTO, SareeDTO } from "@/lib/types";
import { SareeCard } from "./SareeCard";
import { useCart } from "@/components/cart/CartProvider";

export function StoreCatalogClient({
  initialCollections,
  initialSarees,
}: {
  initialCollections: CollectionDTO[];
  initialSarees: SareeDTO[];
}) {
  const searchParams = useSearchParams();
  const initialSavedOnly = searchParams.get("saved") === "1";
  const { savedIds } = useCart();

  const [selectedCollection, setSelectedCollection] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">(
    "featured"
  );
  const [onlyMotion, setOnlyMotion] = useState(false);
  const [onlySaved, setOnlySaved] = useState(initialSavedOnly);
  const [mobileCols, setMobileCols] = useState<1 | 2>(2);

  const filteredSarees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = initialSarees.filter((s) => {
      if (selectedCollection !== "all" && s.collection?.slug !== selectedCollection) {
        return false;
      }
      if (onlySaved && !savedIds.includes(s.id)) {
        return false;
      }
      if (
        onlyMotion &&
        !s.media.some((m) => m.slot === "VIDEO" || m.slot === "SPIN_GIF")
      ) {
        return false;
      }
      if (q) {
        const hay = `${s.title} ${s.fabric} ${s.zariWork} ${s.colorTone} ${s.sku} ${
          s.collection?.name || ""
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [
    initialSarees,
    selectedCollection,
    searchQuery,
    onlyMotion,
    onlySaved,
    savedIds,
    sortBy,
  ]);

  const activeHeading =
    selectedCollection === "all"
      ? "Sarees"
      : initialCollections.find((c) => c.slug === selectedCollection)?.name || "Sarees";

  return (
    <div>
      {/* Editorial Hero Banner matching Tanvi Collections.html */}
      <section className="relative overflow-hidden border-b border-[#A8864A]/35 bg-[#F3E0D6]">
        <div className="temple-pattern-bg pointer-events-none absolute inset-0 opacity-25 mix-blend-multiply" />
        <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-12">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end lg:gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#A8864A]/50 bg-[#FBF3E8]/90 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7B1E3A] sm:px-4 sm:py-1.5 sm:text-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#7D602B]" aria-hidden="true" />
                <span>Tanvi QR Saree Catalog</span>
              </div>
              <h1 className="m-balance font-serif-tanvi mt-2.5 text-[28px] font-semibold leading-[1.15] text-[#5A0F26] sm:mt-3 sm:text-5xl lg:text-6xl">
                See Every Angle Clearly. Order in 1 Click.
              </h1>
              <p className="mt-2.5 line-clamp-3 text-sm leading-[1.5] text-[#4D2A30] sm:mt-3 sm:line-clamp-none sm:text-lg sm:leading-relaxed">
                Inspect Front, Back, Open Pallu, Waist Pleats, 10x Zari Weave, and exact measurements before you message us on WhatsApp—zero checkout forms.
              </p>
            </div>

            {/* 3 Identical-Height Centered Stat Cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:w-auto">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A8864A]/45 bg-[#FBF3E8]/95 px-2 py-2.5 text-center sm:px-4 sm:py-3">
                <p className="font-serif-tanvi whitespace-nowrap text-xl font-bold leading-none text-[#7B1E3A] tabular-nums sm:text-3xl">
                  {initialSarees.length}
                </p>
                <p className="mt-1 text-[11px] font-bold text-[#5F4347] sm:text-xs">
                  Live Sarees
                </p>
              </div>
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A8864A]/45 bg-[#FBF3E8]/95 px-2 py-2.5 text-center sm:px-4 sm:py-3">
                <p className="font-serif-tanvi whitespace-nowrap text-xl font-bold leading-none text-[#7B1E3A] tabular-nums sm:text-3xl">
                  6+
                </p>
                <p className="mt-1 text-[11px] font-bold text-[#5F4347] sm:text-xs">
                  Real Angles
                </p>
              </div>
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A8864A]/45 bg-[#FBF3E8]/95 px-2 py-2.5 text-center sm:px-4 sm:py-3">
                <p className="font-serif-tanvi whitespace-nowrap text-xl font-bold leading-none text-[#187A43] sm:text-3xl">
                  1-Click
                </p>
                <p className="mt-1 text-[11px] font-bold text-[#5F4347] sm:text-xs">
                  WhatsApp
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Controls (Unsticky on mobile so content stays roomy) */}
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6">
        <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-3.5 shadow-sm sm:p-4">
          <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:gap-3">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7D602B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search sarees"
                placeholder="Search sarees, colors, silk…"
                className="h-12 w-full rounded-full border border-[#A8864A]/45 bg-[#FBF3E8] pl-11 pr-4 text-base text-[#3B1C22] placeholder:text-[#5F4347]/75 focus:border-[#7B1E3A] focus:outline-none"
              />
            </div>

            {/* Single-line Horizontal Action Chips */}
            <div className="m-no-scrollbar flex flex-nowrap items-center gap-2 overflow-x-auto py-0.5 sm:flex-wrap">
              <div className="m-tap relative inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-sm font-bold text-[#3B1C22]">
                <SlidersHorizontal className="h-4 w-4 text-[#7D602B]" aria-hidden="true" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")
                  }
                  aria-label="Sort sarees"
                  className="bg-transparent pr-1 font-bold text-[#3B1C22] focus:outline-none"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setOnlyMotion((v) => !v)}
                aria-pressed={onlyMotion}
                className={`m-tap inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-bold ${
                  onlyMotion
                    ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                    : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22]"
                }`}
              >
                <RotateCw className="h-4 w-4" aria-hidden="true" />
                <span>360° / Video</span>
              </button>

              <button
                type="button"
                onClick={() => setOnlySaved((v) => !v)}
                aria-pressed={onlySaved}
                className={`m-tap inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm font-bold ${
                  onlySaved
                    ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                    : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22]"
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${onlySaved ? "fill-current" : ""}`}
                  aria-hidden="true"
                />
                <span>Saved ({savedIds.length})</span>
              </button>
            </div>
          </div>

          {/* Single-Line Category Horizontal Scroller with Scroll-Snap & Fade */}
          <div className="m-no-scrollbar m-edge-fade mt-3 flex snap-x snap-mandatory flex-nowrap gap-2 overflow-x-auto pb-1 pr-6 sm:mt-4">
            <button
              type="button"
              onClick={() => setSelectedCollection("all")}
              className={`m-tap min-h-[40px] shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold ${
                selectedCollection === "all"
                  ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                  : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22] hover:bg-[#F3E0D6]"
              }`}
            >
              All ({initialSarees.length})
            </button>
            {initialCollections.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setSelectedCollection(col.slug)}
                className={`m-tap min-h-[40px] shrink-0 snap-start whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold ${
                  selectedCollection === col.slug
                    ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                    : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22] hover:bg-[#F3E0D6]"
                }`}
              >
                {col.name} ({col._count?.sarees ?? 0})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Saree Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mb-4 flex items-baseline justify-between gap-3 sm:mb-5">
          <h2 className="m-balance font-serif-tanvi text-[26px] font-semibold leading-tight text-[#7B1E3A] sm:text-3xl">
            {activeHeading}
          </h2>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className="text-[13px] font-bold tabular-nums text-[#5F4347] sm:text-sm">
              {filteredSarees.length}{" "}
              {filteredSarees.length === 1 ? "saree" : "sarees"}
            </span>

            {/* Mobile 2-col / 1-col View Toggle */}
            <div
              className="inline-flex rounded-full border border-[#A8864A]/45 bg-[#FFFAF3] p-0.5 sm:hidden"
              role="group"
              aria-label="Grid layout view"
            >
              <button
                type="button"
                onClick={() => setMobileCols(2)}
                aria-label="2-column grid view"
                aria-pressed={mobileCols === 2}
                className={`m-tap flex h-9 w-9 items-center justify-center rounded-full ${
                  mobileCols === 2
                    ? "bg-[#7B1E3A] text-[#FBF3E8]"
                    : "text-[#5F4347]"
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setMobileCols(1)}
                aria-label="Single column view"
                aria-pressed={mobileCols === 1}
                className={`m-tap flex h-9 w-9 items-center justify-center rounded-full ${
                  mobileCols === 1
                    ? "bg-[#7B1E3A] text-[#FBF3E8]"
                    : "text-[#5F4347]"
                }`}
              >
                <Rows2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {filteredSarees.length === 0 ? (
          <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] px-6 py-12 text-center">
            <p className="font-serif-tanvi text-2xl font-semibold text-[#7B1E3A] sm:text-3xl">
              No matching sarees found
            </p>
            <p className="mt-2 text-sm text-[#5F4347] sm:text-base">
              Try clearing your filters or searching another color or silk type.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCollection("all");
                setSearchQuery("");
                setOnlyMotion(false);
                setOnlySaved(false);
              }}
              className="m-tap mt-5 min-h-[44px] rounded-full bg-[#7B1E3A] px-6 text-sm font-bold text-[#FBF3E8]"
            >
              Show All Sarees
            </button>
          </div>
        ) : (
          <div
            className={`grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 ${
              mobileCols === 2 ? "grid-cols-2 gap-3" : "grid-cols-1 gap-5"
            }`}
          >
            {filteredSarees.map((saree) => (
              <SareeCard key={saree.id} saree={saree} mobileCols={mobileCols} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
