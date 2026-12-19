"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Heart,
  LayoutGrid,
  Play,
  Rows2,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type { CollectionDTO, SareeDTO } from "@/lib/types";
import { SareeCard } from "./SareeCard";
import { useCart } from "@/components/cart/CartProvider";
import { useModalA11y } from "@/lib/use-modal-a11y";

type SortKey = "featured" | "popular" | "newest";

export function StoreCatalogClient({
  initialCollections,
  initialSarees,
}: {
  initialCollections: CollectionDTO[];
  initialSarees: SareeDTO[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { savedIds, hydrated } = useCart();

  const [selectedCollection, setSelectedCollection] = useState<string>(
    () => searchParams.get("collection") || "all"
  );
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("q") || ""
  );
  const [sortBy, setSortBy] = useState<SortKey>(() => {
    const val = searchParams.get("sort");
    return val === "popular" || val === "newest" ? val : "featured";
  });
  const [onlyVideo, setOnlyVideo] = useState(
    () => searchParams.get("video") === "1"
  );
  const [onlyInStock, setOnlyInStock] = useState(
    () => searchParams.get("inStock") === "1"
  );
  const [onlySaved, setOnlySaved] = useState(
    () => searchParams.get("saved") === "1"
  );
  const [mobileCols, setMobileCols] = useState<1 | 2>(2);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const sheetRef = useRef<HTMLDivElement | null>(null);
  useModalA11y({
    isOpen: filtersOpen,
    containerRef: sheetRef,
    onClose: () => setFiltersOpen(false),
  });

  useEffect(() => {
    setSelectedCollection(searchParams.get("collection") || "all");
    setSearchQuery(searchParams.get("q") || "");
    const nextSort = searchParams.get("sort");
    setSortBy(nextSort === "popular" || nextSort === "newest" ? nextSort : "featured");
    setOnlyVideo(searchParams.get("video") === "1");
    setOnlyInStock(searchParams.get("inStock") === "1");
    setOnlySaved(searchParams.get("saved") === "1");
  }, [searchParams]);

  const syncUrl = useCallback(
    (overrides: {
      collection?: string;
      q?: string;
      sort?: SortKey;
      saved?: boolean;
      video?: boolean;
      inStock?: boolean;
    }) => {
      const next = new URLSearchParams(searchParams.toString());
      const col = overrides.collection ?? selectedCollection;
      const qVal = overrides.q ?? searchQuery;
      const sortVal = overrides.sort ?? sortBy;
      const savedVal = overrides.saved ?? onlySaved;
      const videoVal = overrides.video ?? onlyVideo;
      const stockVal = overrides.inStock ?? onlyInStock;

      if (col && col !== "all") next.set("collection", col);
      else next.delete("collection");

      if (qVal.trim()) next.set("q", qVal.trim());
      else next.delete("q");

      if (sortVal && sortVal !== "featured") next.set("sort", sortVal);
      else next.delete("sort");

      if (savedVal) next.set("saved", "1");
      else next.delete("saved");

      if (videoVal) next.set("video", "1");
      else next.delete("video");

      if (stockVal) next.set("inStock", "1");
      else next.delete("inStock");

      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [
      onlyInStock,
      onlySaved,
      onlyVideo,
      pathname,
      router,
      searchParams,
      searchQuery,
      selectedCollection,
      sortBy,
    ]
  );

  const activeFilterCount =
    (sortBy !== "featured" ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (onlyVideo ? 1 : 0) +
    (onlySaved ? 1 : 0) +
    (selectedCollection !== "all" ? 1 : 0);

  const clearAllFilters = () => {
    setSelectedCollection("all");
    setSearchQuery("");
    setOnlyVideo(false);
    setOnlyInStock(false);
    setOnlySaved(false);
    setSortBy("featured");
    router.replace(pathname, { scroll: false });
  };

  const filteredSarees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = initialSarees.filter((s) => {
      if (selectedCollection !== "all" && s.collection?.slug !== selectedCollection) {
        return false;
      }
      if (onlyInStock && (!s.inStock || s.stockQty <= 0)) {
        return false;
      }
      if (onlySaved && (!hydrated || !savedIds.includes(s.id))) {
        return false;
      }
      if (onlyVideo && !s.media.some((m) => m.slot === "VIDEO")) {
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

    if (sortBy === "popular") {
      return [...list].sort((a, b) => b.viewsCount - a.viewsCount);
    }
    if (sortBy === "newest") {
      return [...list].sort((a, b) =>
        (b.createdAt || "").localeCompare(a.createdAt || "")
      );
    }
    return list;
  }, [
    initialSarees,
    selectedCollection,
    searchQuery,
    onlyInStock,
    onlyVideo,
    onlySaved,
    hydrated,
    savedIds,
    sortBy,
  ]);

  const activeHeading =
    selectedCollection === "all"
      ? "Sarees"
      : initialCollections.find((c) => c.slug === selectedCollection)?.name || "Sarees";

  const maxAngles = useMemo(() => {
    const counts = initialSarees.map(
      (s) => s.angleCount ?? s.media.filter((m) => m.mediaType === "IMAGE").length
    );
    return counts.length > 0 ? Math.max(...counts) : 5;
  }, [initialSarees]);

  const inStockCount = useMemo(
    () => initialSarees.filter((s) => s.inStock && s.stockQty > 0).length,
    [initialSarees]
  );

  const showHydrationPending = onlySaved && !hydrated;

  return (
    <div>
      {/* Editorial Hero Banner */}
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
                See Every Angle Clearly. Ask on WhatsApp in 1 Click.
              </h1>
              <p className="mt-2.5 line-clamp-3 text-sm leading-[1.5] text-[#4D2A30] sm:mt-3 sm:line-clamp-none sm:text-lg sm:leading-relaxed">
                Inspect Front Drape, Back &amp; Blouse, Open Pallu, Waist Pleats, and Wooden Stand with exact measurements—then message us on WhatsApp for pricing.
              </p>
            </div>

            {/* Live Computed Stat Cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:w-auto">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A8864A]/45 bg-[#FBF3E8]/95 px-2 py-2.5 text-center sm:px-4 sm:py-3">
                <p className="font-serif-tanvi whitespace-nowrap text-xl font-bold leading-none text-[#7B1E3A] tabular-nums sm:text-3xl">
                  {inStockCount}
                </p>
                <p className="mt-1 text-[11px] font-bold text-[#5F4347] sm:text-xs">
                  Ready Sarees
                </p>
              </div>
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A8864A]/45 bg-[#FBF3E8]/95 px-2 py-2.5 text-center sm:px-4 sm:py-3">
                <p className="font-serif-tanvi whitespace-nowrap text-xl font-bold leading-none text-[#7B1E3A] tabular-nums sm:text-3xl">
                  {maxAngles}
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

      {/* Search + Compact Filters Button & Category Chips */}
      <section className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6">
        <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-3.5 shadow-sm sm:p-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7D602B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  syncUrl({ q: val });
                }}
                aria-label="Search sarees"
                placeholder="Search sarees, colors, silk…"
                className="h-12 w-full rounded-full border border-[#A8864A]/45 bg-[#FBF3E8] pl-11 pr-4 text-base text-[#3B1C22] placeholder:text-[#5F4347]/75 focus:border-[#7B1E3A] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={filtersOpen}
              className={`m-tap inline-flex h-12 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-bold ${
                activeFilterCount > 0
                  ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                  : "border-[#A8864A]/50 bg-[#FBF3E8] text-[#3B1C22]"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FBF3E8] px-1.5 text-xs font-extrabold tabular-nums text-[#7B1E3A]">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Single-Line Category Horizontal Scroller with Scroll-Snap & Fade */}
          <div className="m-no-scrollbar m-edge-fade mt-3 flex snap-x snap-mandatory flex-nowrap gap-2 overflow-x-auto pb-1 pr-6 sm:mt-4">
            <button
              type="button"
              onClick={() => {
                setSelectedCollection("all");
                syncUrl({ collection: "all" });
              }}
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
                onClick={() => {
                  setSelectedCollection(col.slug);
                  syncUrl({ collection: col.slug });
                }}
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
              {showHydrationPending
                ? "Loading saved…"
                : `${filteredSarees.length} ${
                    filteredSarees.length === 1 ? "saree" : "sarees"
                  }`}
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

        {showHydrationPending ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="overflow-hidden rounded-2xl border border-[#A8864A]/30 bg-[#FFFAF3] p-2"
              >
                <div className="aspect-[4/5] animate-pulse rounded-xl bg-[#F4E4D8] sm:aspect-[3/4]" />
                <div className="space-y-2 p-3">
                  <div className="h-3 w-1/2 animate-pulse rounded bg-[#F3E0D6]" />
                  <div className="h-5 w-4/5 animate-pulse rounded bg-[#F3E0D6]" />
                  <div className="h-10 w-full animate-pulse rounded-full bg-[#F3E0D6]" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredSarees.length === 0 ? (
          <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] px-6 py-12 text-center">
            <p className="font-serif-tanvi text-2xl font-semibold text-[#7B1E3A] sm:text-3xl">
              No matching sarees found
            </p>
            <p className="mt-2 text-sm text-[#5F4347] sm:text-base">
              Try clearing your filters or searching another color or silk type.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="m-tap mt-5 min-h-[44px] rounded-full bg-[#7B1E3A] px-6 py-2.5 text-sm font-bold text-[#FBF3E8]"
            >
              Show All Sarees
            </button>
          </div>
        ) : (
          <div
            className={`grid gap-3 sm:grid-cols-2 sm:gap-7 lg:grid-cols-3 ${
              mobileCols === 2 ? "grid-cols-2" : "grid-cols-1 gap-4"
            }`}
          >
            {filteredSarees.map((saree, idx) => (
              <SareeCard
                key={saree.id}
                saree={saree}
                mobileCols={mobileCols}
                priority={idx === 0}
              />
            ))}
          </div>
        )}
      </section>

      {/* Filters & Sort Bottom Sheet */}
      {filtersOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#3B1C22]/55 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setFiltersOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Filter and sort sarees"
        >
          <div
            ref={sheetRef}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl border border-[#A8864A]/45 bg-[#FFFAF3] p-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))] shadow-2xl focus:outline-none sm:rounded-3xl sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[#A8864A]/25 pb-3">
              <h3 className="font-serif-tanvi text-2xl font-bold text-[#7B1E3A]">
                Filter &amp; Sort Sarees
              </h3>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#A8864A]/40 bg-[#FBF3E8] text-[#3B1C22]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-5">
              <div>
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#7D602B]">
                  Sort Order
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "featured", label: "Featured" },
                      { id: "popular", label: "Most Viewed" },
                      { id: "newest", label: "Newest" },
                    ] as const
                  ).map((opt) => {
                    const active = sortBy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSortBy(opt.id);
                          syncUrl({ sort: opt.id });
                        }}
                        className={`m-tap min-h-[42px] rounded-xl border px-3 text-xs font-bold ${
                          active
                            ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                            : "border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#7D602B]">
                  Quick Filters
                </p>

                <button
                  type="button"
                  onClick={() => {
                    const next = !onlyInStock;
                    setOnlyInStock(next);
                    syncUrl({ inStock: next });
                  }}
                  aria-pressed={onlyInStock}
                  className={`m-tap flex min-h-[46px] w-full items-center justify-between rounded-xl border px-4 text-sm font-bold ${
                    onlyInStock
                      ? "border-[#7B1E3A] bg-[#F3E0D6] text-[#7B1E3A]"
                      : "border-[#A8864A]/40 bg-[#FBF3E8] text-[#3B1C22]"
                  }`}
                >
                  <span>Ready in Stock Only</span>
                  {onlyInStock && <Check className="h-4 w-4" aria-hidden="true" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !onlyVideo;
                    setOnlyVideo(next);
                    syncUrl({ video: next });
                  }}
                  aria-pressed={onlyVideo}
                  className={`m-tap flex min-h-[46px] w-full items-center justify-between rounded-xl border px-4 text-sm font-bold ${
                    onlyVideo
                      ? "border-[#7B1E3A] bg-[#F3E0D6] text-[#7B1E3A]"
                      : "border-[#A8864A]/40 bg-[#FBF3E8] text-[#3B1C22]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Drape Video Only
                  </span>
                  {onlyVideo && <Check className="h-4 w-4" aria-hidden="true" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !onlySaved;
                    setOnlySaved(next);
                    syncUrl({ saved: next });
                  }}
                  aria-pressed={onlySaved}
                  className={`m-tap flex min-h-[46px] w-full items-center justify-between rounded-xl border px-4 text-sm font-bold ${
                    onlySaved
                      ? "border-[#7B1E3A] bg-[#F3E0D6] text-[#7B1E3A]"
                      : "border-[#A8864A]/40 bg-[#FBF3E8] text-[#3B1C22]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Heart className="h-4 w-4" aria-hidden="true" />
                    Saved Sarees ({savedIds.length})
                  </span>
                  {onlySaved && <Check className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-[#A8864A]/25 pt-4">
              <button
                type="button"
                onClick={clearAllFilters}
                className="m-tap min-h-[46px] flex-1 rounded-full border border-[#7B1E3A]/35 text-sm font-bold text-[#7B1E3A]"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="m-tap min-h-[46px] flex-1 rounded-full bg-[#7B1E3A] text-sm font-bold text-[#FBF3E8]"
              >
                Show {filteredSarees.length} Sarees
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
