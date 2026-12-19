"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  Images,
  Maximize2,
  Play,
  RotateCw,
  Search,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { SareeMediaDTO } from "@/lib/types";

type ViewerMode = "angles" | "360" | "zoom" | "video";

const SLOT_LABELS: Record<string, string> = {
  FRONT: "Front Drape",
  BACK: "Back & Blouse",
  PALLU: "Open Pallu",
  PLEATS: "Waist Pleats",
  STAND: "Wooden Stand",
  CLOSEUP: "10x Zari Zoom",
  SPIN_GIF: "360° Turntable",
  VIDEO: "Drape Video",
};

export function RealismViewer({
  title,
  media,
  isSaved = false,
  onToggleSave,
  onShare,
  copiedShare = false,
  lightboxIdxExternal,
  onCloseLightboxExternal,
}: {
  title: string;
  media: SareeMediaDTO[];
  isSaved?: boolean;
  onToggleSave?: () => void;
  onShare?: () => void;
  copiedShare?: boolean;
  lightboxIdxExternal?: number | null;
  onCloseLightboxExternal?: () => void;
}) {
  const imageSlides = useMemo(
    () => media.filter((m) => m.mediaType === "IMAGE" && m.slot !== "SPIN_GIF"),
    [media]
  );
  const spinGif = useMemo(
    () => media.find((m) => m.slot === "SPIN_GIF"),
    [media]
  );
  const videoItem = useMemo(
    () => media.find((m) => m.slot === "VIDEO" || m.mediaType === "VIDEO"),
    [media]
  );
  const closeupItem = useMemo(
    () =>
      media.find((m) => m.slot === "CLOSEUP") ||
      imageSlides[imageSlides.length - 1],
    [media, imageSlides]
  );

  const scrubSequence = useMemo(() => {
    const order = ["FRONT", "STAND", "PALLU", "BACK", "PLEATS"];
    const ordered: SareeMediaDTO[] = [];
    for (const s of order) {
      const found = imageSlides.find((m) => m.slot === s);
      if (found) ordered.push(found);
    }
    for (const m of imageSlides) {
      if (!ordered.some((o) => o.id === m.id)) ordered.push(m);
    }
    return ordered;
  }, [imageSlides]);

  const [mode, setMode] = useState<ViewerMode>("angles");
  const [activeIdx, setActiveIdx] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [lightboxZoom, setLightboxZoom] = useState(1);

  // Sync external lightbox trigger (from "Look from Every Angle")
  useEffect(() => {
    if (typeof lightboxIdxExternal === "number" && lightboxIdxExternal >= 0) {
      setMode("angles");
      setActiveIdx(Math.min(lightboxIdxExternal, Math.max(0, imageSlides.length - 1)));
      setLightboxZoom(1);
      setFullscreenOpen(true);
    }
  }, [lightboxIdxExternal, imageSlides.length]);

  const closeLightbox = () => {
    setFullscreenOpen(false);
    setLightboxZoom(1);
    onCloseLightboxExternal?.();
  };

  // Auto-scroll active thumbnail into view
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  useEffect(() => {
    const el = thumbRefs.current[activeIdx];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [activeIdx]);

  // Swipe gestures for main gallery & lightbox
  const swipeStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      swipeStartX.current = e.touches[0].clientX;
    }
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartX.current === null || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) > 42 && imageSlides.length > 1) {
      if (dx < 0) {
        setActiveIdx((i) => (i + 1) % imageSlides.length);
      } else {
        setActiveIdx((i) => (i - 1 + imageSlides.length) % imageSlides.length);
      }
    }
  };

  // 360 Interactive Drag State
  const [spinModeType, setSpinModeType] = useState<"gif" | "scrub">(
    spinGif ? "gif" : "scrub"
  );
  const [scrubProgress, setScrubProgress] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const dragStartProgress = useRef(0);

  // 10x Loupe State
  const [zoomLevel, setZoomLevel] = useState<number>(3);
  const [loupePos, setLoupePos] = useState({ x: 50, y: 50 });
  const [loupeActive, setLoupeActive] = useState(false);

  // Video Slow-Mo State
  const [slowMo, setSlowMo] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeSlide = imageSlides[activeIdx] || imageSlides[0];
  const scrubIdx =
    scrubSequence.length > 0
      ? Math.min(
          scrubSequence.length - 1,
          Math.floor((scrubProgress / 100) * scrubSequence.length)
        )
      : 0;
  const activeScrubSlide = scrubSequence[scrubIdx] || activeSlide;

  const handleScrubPointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
    dragStartProgress.current = scrubProgress;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleScrubPointerMove = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    const next = (dragStartProgress.current + dx * 0.45 + 100) % 100;
    setScrubProgress(next < 0 ? next + 100 : next);
  };

  const handleScrubPointerUp = () => {
    dragStartX.current = null;
  };

  const updateLoupeFromClient = (
    el: HTMLElement,
    clientX: number,
    clientY: number
  ) => {
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setLoupePos({ x, y });
  };

  const toggleVideoSpeed = () => {
    const next = !slowMo;
    setSlowMo(next);
    if (videoRef.current) {
      videoRef.current.playbackRate = next ? 0.5 : 1;
    }
  };

  const activeLabel =
    activeSlide?.label ||
    SLOT_LABELS[activeSlide?.slot || ""] ||
    activeSlide?.slot ||
    "Front Drape";

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Main Viewport */}
      <div className="tanvi-niche overflow-hidden rounded-2xl p-1.5 sm:p-2.5">
        {mode === "angles" && activeSlide && (
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative aspect-[4/5] max-h-[62vh] w-full overflow-hidden rounded-xl bg-[#F4E4D8] sm:aspect-[3/4] sm:max-h-none"
          >
            <img
              src={activeSlide.url}
              alt={`${activeLabel} - ${title}`}
              className="h-full w-full cursor-zoom-in object-cover object-top"
              onClick={() => setFullscreenOpen(true)}
            />

            {/* Bottom readability gradient for label + counter */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#1E0A10]/65 via-[#1E0A10]/20 to-transparent" />

            {/* Mobile Overlaid Top-Left Back + Top-Right Share & Save */}
            <Link
              href="/collections"
              aria-label="Back to All Collections"
              className="m-tap absolute left-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full sm:hidden"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#3B1C22] shadow-sm">
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </span>
            </Link>

            <div className="absolute right-2 top-2 z-10 flex items-center gap-1 sm:hidden">
              {onShare && (
                <button
                  type="button"
                  onClick={onShare}
                  aria-label={copiedShare ? "Link copied" : "Share saree"}
                  className="m-tap flex h-11 w-11 items-center justify-center rounded-full"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#3B1C22] shadow-sm">
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              )}
              {onToggleSave && (
                <button
                  type="button"
                  onClick={onToggleSave}
                  aria-label={isSaved ? "Remove from saved" : "Save saree"}
                  className="m-tap flex h-11 w-11 items-center justify-center rounded-full"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full shadow-sm ${
                      isSaved
                        ? "bg-[#7B1E3A] text-[#FBF3E8]"
                        : "bg-white/90 text-[#7B1E3A]"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              )}
            </div>

            {/* Bottom-Left Look Label + Bottom-Right Counter */}
            <div className="absolute bottom-3 left-3 rounded-full bg-[#240B13]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#FBF3E8] backdrop-blur-sm sm:top-3 sm:bottom-auto sm:px-3.5 sm:py-1.5 sm:text-xs">
              {activeLabel}
            </div>

            <div className="absolute bottom-3 right-3 flex items-center gap-2 sm:top-3 sm:bottom-auto">
              <span className="rounded-full bg-[#FBF3E8]/92 px-3 py-1 text-xs font-extrabold tabular-nums text-[#3B1C22] shadow-sm sm:py-1.5">
                {activeIdx + 1} / {imageSlides.length}
              </span>
            </div>

            {/* Prev / Next 40px Semi-Transparent Arrows */}
            {imageSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((i) => (i - 1 + imageSlides.length) % imageSlides.length)
                  }
                  aria-label="Previous look"
                  className="m-tap absolute left-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#3B1C22] shadow transition hover:bg-[#7B1E3A] hover:text-[#FBF3E8]">
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => (i + 1) % imageSlides.length)}
                  aria-label="Next look"
                  className="m-tap absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#3B1C22] shadow transition hover:bg-[#7B1E3A] hover:text-[#FBF3E8]">
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </button>
              </>
            )}

            {/* Desktop Full Screen Button (Mobile taps image directly) */}
            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              aria-label="View full screen"
              className="m-tap absolute bottom-3 right-3 hidden items-center gap-1.5 rounded-full bg-[#3B1C22]/85 px-4 py-2 text-xs font-bold text-[#FBF3E8] backdrop-blur-sm transition hover:bg-[#7B1E3A] sm:inline-flex"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Full Screen</span>
            </button>
          </div>
        )}

        {mode === "360" && (
          <div className="space-y-3">
            {spinGif && (
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSpinModeType("gif")}
                  className={`m-tap min-h-[38px] rounded-full px-4 py-1.5 text-xs font-bold ${
                    spinModeType === "gif"
                      ? "bg-[#7B1E3A] text-[#FBF3E8]"
                      : "bg-[#FBF3E8] text-[#3B1C22]"
                  }`}
                >
                  Auto 360° Turntable
                </button>
                <button
                  type="button"
                  onClick={() => setSpinModeType("scrub")}
                  className={`m-tap min-h-[38px] rounded-full px-4 py-1.5 text-xs font-bold ${
                    spinModeType === "scrub"
                      ? "bg-[#7B1E3A] text-[#FBF3E8]"
                      : "bg-[#FBF3E8] text-[#3B1C22]"
                  }`}
                >
                  Drag Angle Scrub
                </button>
              </div>
            )}

            {spinGif && spinModeType === "gif" ? (
              <div className="relative aspect-[4/5] max-h-[62vh] w-full overflow-hidden rounded-xl bg-[#F4E4D8] sm:aspect-[3/4] sm:max-h-none">
                <img
                  src={spinGif.url}
                  alt={`360° Turntable - ${title}`}
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#3B1C22]/85 px-4 py-1.5 text-xs font-bold text-[#FBF3E8] backdrop-blur-sm">
                  Continuous 360° Turntable Preview
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div
                  onPointerDown={handleScrubPointerDown}
                  onPointerMove={handleScrubPointerMove}
                  onPointerUp={handleScrubPointerUp}
                  onPointerCancel={handleScrubPointerUp}
                  className="relative aspect-[4/5] max-h-[62vh] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-xl bg-[#F4E4D8] sm:aspect-[3/4] sm:max-h-none"
                >
                  {activeScrubSlide && (
                    <img
                      src={activeScrubSlide.url}
                      alt={`${activeScrubSlide.label || "360 view"} - ${title}`}
                      draggable={false}
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                  <div className="absolute left-3 top-3 rounded-full bg-[#3B1C22]/85 px-3 py-1.5 text-xs font-bold tabular-nums text-[#FBF3E8]">
                    {activeScrubSlide?.label ||
                      SLOT_LABELS[activeScrubSlide?.slot || ""] ||
                      "Angle"}{" "}
                    · {Math.round((scrubProgress / 100) * 360)}°
                  </div>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#3B1C22]/85 px-4 py-1.5 text-xs font-bold text-[#FBF3E8]">
                    ← Drag left or right to rotate →
                  </div>
                </div>

                <div className="px-2 pb-1">
                  <input
                    type="range"
                    min={0}
                    max={99}
                    value={Math.round(scrubProgress)}
                    onChange={(e) => setScrubProgress(Number(e.target.value))}
                    aria-label="Rotate 360 degrees"
                    className="w-full accent-[#7B1E3A]"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {mode === "zoom" && closeupItem && (
          <div className="space-y-3">
            <div
              onMouseEnter={() => setLoupeActive(true)}
              onMouseLeave={() => setLoupeActive(false)}
              onMouseMove={(e) =>
                updateLoupeFromClient(e.currentTarget, e.clientX, e.clientY)
              }
              onTouchStart={(e) => {
                setLoupeActive(true);
                if (e.touches[0]) {
                  updateLoupeFromClient(
                    e.currentTarget,
                    e.touches[0].clientX,
                    e.touches[0].clientY
                  );
                }
              }}
              onTouchMove={(e) => {
                if (e.touches[0]) {
                  updateLoupeFromClient(
                    e.currentTarget,
                    e.touches[0].clientX,
                    e.touches[0].clientY
                  );
                }
              }}
              className="relative aspect-[4/5] max-h-[62vh] w-full cursor-crosshair touch-none overflow-hidden rounded-xl bg-[#F4E4D8] sm:aspect-[3/4] sm:max-h-none"
            >
              <img
                src={closeupItem.url}
                alt={`10x Zari Zoom - ${title}`}
                className="h-full w-full object-cover transition-transform duration-150"
                style={{
                  transform: loupeActive ? `scale(${zoomLevel})` : "scale(1.15)",
                  transformOrigin: `${loupePos.x}% ${loupePos.y}%`,
                }}
              />
              <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#3B1C22]/85 px-3.5 py-1.5 text-xs font-bold text-[#FBF3E8]">
                Move finger or cursor to inspect weave
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
              <span className="text-xs font-bold text-[#5F4347]">
                Zoom Strength:
              </span>
              <div className="flex gap-2">
                {[2, 3.5, 5].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => {
                      setZoomLevel(z);
                      setLoupeActive(true);
                    }}
                    className={`m-tap min-h-[38px] rounded-full px-3.5 py-1 text-xs font-bold ${
                      zoomLevel === z && loupeActive
                        ? "bg-[#7B1E3A] text-[#FBF3E8]"
                        : "border border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22]"
                    }`}
                  >
                    {z}x Zoom
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {mode === "video" && (
          <div className="relative aspect-[4/5] max-h-[62vh] w-full overflow-hidden rounded-xl bg-[#2C1118] sm:aspect-[3/4] sm:max-h-none">
            {videoItem ? (
              <>
                <video
                  ref={videoRef}
                  src={videoItem.url}
                  controls
                  playsInline
                  loop
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={toggleVideoSpeed}
                  className="m-tap absolute right-3 top-3 min-h-[38px] rounded-full bg-[#3B1C22]/90 px-3.5 py-1.5 text-xs font-bold text-[#FBF3E8] shadow"
                >
                  {slowMo ? "0.5x Slow-Mo (On)" : "1x Speed · Slow-Mo"}
                </button>
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[#FBF3E8]">
                <Play className="mb-3 h-11 w-11 text-[#D1AE6E]" aria-hidden="true" />
                <h4 className="font-serif-tanvi text-2xl font-semibold">
                  Real Motion Drape Video Coming Soon
                </h4>
                <p className="mt-2 max-w-xs text-sm text-[#EAD7CC]">
                  Inspect all {imageSlides.length} studio angles,{" "}
                  {spinGif ? "the 360° turntable," : "360° rotate,"} and 10x zari zoom now—or request a live WhatsApp video check below.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMode("360")}
                    className="m-tap min-h-[42px] rounded-full bg-[#D1AE6E] px-4 py-2 text-xs font-extrabold text-[#2B0D14]"
                  >
                    Open 360° Rotate
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("zoom")}
                    className="m-tap min-h-[42px] rounded-full border border-[#D1AE6E]/60 px-4 py-2 text-xs font-bold text-[#FBF3E8]"
                  >
                    Open 10x Zari Zoom
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dot indicators under gallery (Angles mode, max 6 dots) */}
      {mode === "angles" && imageSlides.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 sm:hidden" aria-label="Gallery slide indicators">
          {imageSlides.slice(0, 6).map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`View slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                activeIdx === idx ? "w-5 bg-[#7B1E3A]" : "w-2 bg-[#A8864A]/45"
              }`}
            />
          ))}
        </div>
      )}

      {/* Mode Switcher: Single-line Horizontal Segmented Scroller on Mobile, 4-col on Desktop */}
      <div className="m-no-scrollbar m-edge-fade flex snap-x snap-mandatory flex-nowrap gap-2 overflow-x-auto pr-5 sm:grid sm:grid-cols-4 sm:overflow-visible sm:pr-0">
        <button
          type="button"
          onClick={() => setMode("angles")}
          className={`m-tap flex min-h-[40px] shrink-0 snap-start items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold sm:min-h-[46px] sm:rounded-xl sm:px-3 sm:text-sm ${
            mode === "angles"
              ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
              : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
          }`}
        >
          <Images className="h-4 w-4" aria-hidden="true" />
          <span>All Looks ({imageSlides.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setMode("360")}
          className={`m-tap flex min-h-[40px] shrink-0 snap-start items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold sm:min-h-[46px] sm:rounded-xl sm:px-3 sm:text-sm ${
            mode === "360"
              ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
              : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
          }`}
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          <span>360° Rotate</span>
        </button>

        <button
          type="button"
          onClick={() => setMode("zoom")}
          className={`m-tap flex min-h-[40px] shrink-0 snap-start items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold sm:min-h-[46px] sm:rounded-xl sm:px-3 sm:text-sm ${
            mode === "zoom"
              ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
              : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
          }`}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>10x Zari Zoom</span>
        </button>

        <button
          type="button"
          onClick={() => setMode("video")}
          className={`m-tap flex min-h-[40px] shrink-0 snap-start items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold sm:min-h-[46px] sm:rounded-xl sm:px-3 sm:text-sm ${
            mode === "video"
              ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
              : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
          }`}
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          <span>Drape Video</span>
        </button>
      </div>

      {/* Horizontal Scroll-Snap Thumbnail Row on Mobile (72x92px), 6-col Grid on Desktop */}
      {imageSlides.length > 0 && (
        <div className="m-no-scrollbar flex snap-x snap-mandatory flex-nowrap gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-6 sm:overflow-visible">
          {imageSlides.map((m, idx) => {
            const selected = mode === "angles" && activeIdx === idx;
            const label = m.label || SLOT_LABELS[m.slot] || m.slot;
            return (
              <button
                key={m.id}
                ref={(el) => {
                  thumbRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => {
                  setMode("angles");
                  setActiveIdx(idx);
                }}
                aria-label={`View ${label}`}
                className={`m-tap group w-[72px] shrink-0 snap-start overflow-hidden rounded-[10px] border p-1 text-left sm:w-auto sm:rounded-xl ${
                  selected
                    ? "border-2 border-[#7B1E3A] bg-[#F3E0D6]"
                    : "border-[#A8864A]/35 bg-[#FFFAF3] hover:border-[#7B1E3A]/60"
                }`}
              >
                <div className="h-[92px] w-full overflow-hidden rounded-lg bg-[#F4E4D8] sm:aspect-[3/4] sm:h-auto">
                  <img
                    src={m.url}
                    alt={`${label} - ${title}`}
                    className="h-full w-full object-cover object-top transition group-hover:scale-105"
                  />
                </div>
                <span className="mt-1 block truncate text-center text-[11px] font-bold text-[#3B1C22]">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox Modal (Swipe + Zoom Controls) */}
      {fullscreenOpen && activeSlide && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1B090F]/95 p-4"
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen saree gallery"
        >
          <div
            className="absolute inset-x-4 top-4 flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="rounded-full bg-[#3B1C22] px-3.5 py-1.5 text-xs font-bold tabular-nums text-[#FBF3E8]">
              {activeLabel} ({activeIdx + 1}/{imageSlides.length})
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoom((z) => (z > 1 ? 1 : 2.2))}
                aria-label={lightboxZoom > 1 ? "Zoom out" : "Zoom in"}
                className="m-tap flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF3E8] text-[#3B1C22]"
              >
                {lightboxZoom > 1 ? (
                  <ZoomOut className="h-5 w-5" />
                ) : (
                  <ZoomIn className="h-5 w-5" />
                )}
              </button>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close fullscreen"
                className="m-tap flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF3E8] text-[#3B1C22]"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          <div
            className="flex max-h-[76vh] w-full items-center justify-center overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeSlide.url}
              alt={`${activeLabel} - ${title}`}
              onClick={() => setLightboxZoom((z) => (z > 1 ? 1 : 2))}
              className="max-h-[74vh] w-auto max-w-full cursor-zoom-in rounded-xl object-contain transition-transform duration-200"
              style={{ transform: `scale(${lightboxZoom})` }}
            />
          </div>

          {imageSlides.length > 1 && (
            <div
              className="mt-4 flex items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  setLightboxZoom(1);
                  setActiveIdx(
                    (i) => (i - 1 + imageSlides.length) % imageSlides.length
                  );
                }}
                aria-label="Previous fullscreen photo"
                className="m-tap min-h-[44px] rounded-full bg-[#FBF3E8] px-5 text-sm font-bold text-[#3B1C22]"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxZoom(1);
                  setActiveIdx((i) => (i + 1) % imageSlides.length);
                }}
                aria-label="Next fullscreen photo"
                className="m-tap min-h-[44px] rounded-full bg-[#FBF3E8] px-5 text-sm font-bold text-[#3B1C22]"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
