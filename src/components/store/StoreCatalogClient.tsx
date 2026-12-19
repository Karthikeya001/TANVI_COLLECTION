"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Heart,
  RotateCw,
  Search,
  Sparkles,
  SlidersHorizontal,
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

  return (
    <div>
      {/* Editorial Hero Banner matching Tanvi Collections.html */}
      <section className="relative overflow-hidden border-b border-[#A8864A]/35 bg-[#F3E0D6]">
        <div className="temple-pattern-bg pointer-events-none absolute inset-0 opacity-25 mix-blend-multiply" />
        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#A8864A]/50 bg-[#FBF3E8]/90 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#7B1E3A]">
                <Sparkles className="h-3.5 w-3.5 text-[#A8864A]" />
                Tanvi Live QR Saree Catalog
              </div>
              <h1 className="font-serif-tanvi mt-3 text-4xl font-semibold leading-tight text-[#5A0F26] sm:text-5xl lg:text-6xl">
                See Every Angle Clearly. Order in 1 Click.
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[#4D2A30] sm:text-lg">
                Inspect Front, Back, Open Pallu, Waist Pleats, 10x Zari Weave, and exact measurements before you message us on WhatsApp—zero checkout forms.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:w-auto">
              <div className="rounded-2xl border border-[#A8864A]/45 bg-[#FBF3E8]/95 px-4 py-3 text-center">
                <p className="font-serif-tanvi text-2xl font-bold text-[#7B1E3A] sm:text-3xl">
                  {initialSarees.length}
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A5C5F]">
                  Live Sarees
                </p>
              </div>
              <div className="rounded-2xl border border-[#A8864A]/45 bg-[#FBF3E8]/95 px-4 py-3 text-center">
                <p className="font-serif-tanvi text-2xl font-bold text-[#7B1E3A] sm:text-3xl">
                  6+
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A5C5F]">
                  Real Angles
                </p>
              </div>
              <div className="rounded-2xl border border-[#A8864A]/45 bg-[#FBF3E8]/95 px-4 py-3 text-center">
                <p className="font-serif-tanvi text-2xl font-bold text-[#187A43] sm:text-3xl">
                  1-Click
                </p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A5C5F]">
                  WhatsApp
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Bar */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A8864A]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by saree color, silk, border, zari, or SKU..."
                className="min-h-[48px] w-full rounded-full border border-[#A8864A]/45 bg-[#FBF3E8] pl-12 pr-4 text-base text-[#3B1C22] placeholder:text-[#7A5C5F]/75 focus:border-[#7B1E3A] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setOnlyMotion((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-sm font-bold transition ${
                  onlyMotion
                    ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                    : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22]"
                }`}
              >
                <RotateCw className="h-4 w-4" />
                <span>360° / Video</span>
              </button>

              <button
                type="button"
                onClick={() => setOnlySaved((v) => !v)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-sm font-bold transition ${
                  onlySaved
                    ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                    : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22]"
                }`}
              >
                <Heart className="h-4 w-4" />
                <span>Saved ({savedIds.length})</span>
              </button>

              <div className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-sm font-bold text-[#3B1C22]">
                <SlidersHorizontal className="h-4 w-4 text-[#A8864A]" />
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")
                  }
                  aria-label="Sort sarees"
                  className="bg-transparent font-bold text-[#3B1C22] focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Collection Pills */}
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCollection("all")}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition ${
                selectedCollection === "all"
                  ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8] shadow-sm"
                  : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22] hover:bg-[#F3E0D6]"
              }`}
            >
              All Sarees ({initialSarees.length})
            </button>
            {initialCollections.map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => setSelectedCollection(col.slug)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition ${
                  selectedCollection === col.slug
                    ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8] shadow-sm"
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
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-serif-tanvi text-3xl font-semibold text-[#7B1E3A]">
            {selectedCollection === "all"
              ? "All Curated Sarees"
              : initialCollections.find((c) => c.slug === selectedCollection)?.name}
          </h2>
          <span className="text-sm font-bold text-[#7A5C5F]">
            Showing {filteredSarees.length} {filteredSarees.length === 1 ? "saree" : "sarees"}
          </span>
        </div>

        {filteredSarees.length === 0 ? (
          <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] px-6 py-14 text-center">
            <p className="font-serif-tanvi text-3xl font-semibold text-[#7B1E3A]">
              No matching sarees found
            </p>
            <p className="mt-2 text-base text-[#7A5C5F]">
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
              className="mt-5 rounded-full bg-[#7B1E3A] px-6 py-3 text-sm font-bold text-[#FBF3E8]"
            >
              Show All Sarees
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSarees.map((saree) => (
              <SareeCard key={saree.id} saree={saree} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
