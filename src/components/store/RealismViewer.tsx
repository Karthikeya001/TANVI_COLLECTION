"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Heart,
  Images,
  Maximize2,
  Play,
  RotateCcw,
  Share2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { SareeMediaDTO } from "@/lib/types";
import { useModalA11y } from "@/lib/use-modal-a11y";

type ViewerMode = "angles" | "video";

const SLOT_LABELS: Record<string, string> = {
  FRONT: "Front Drape",
  BACK: "Back & Blouse",
  PALLU: "Open Pallu",
  PLEATS: "Waist Pleats",
  STAND: "Wooden Stand",
  VIDEO: "Drape Video",
};

const HIDDEN_SLOTS = new Set(["SPIN_GIF", "CLOSEUP"]);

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
    () => media.filter((m) => m.mediaType === "IMAGE" && !HIDDEN_SLOTS.has(m.slot)),
    [media]
  );
  const videoItem = useMemo(
    () => media.find((m) => m.slot === "VIDEO" || m.mediaType === "VIDEO"),
    [media]
  );

  const [mode, setMode] = useState<ViewerMode>("angles");
  const [activeIdx, setActiveIdx] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  // Lightbox Zoom & Pan State (transform: translate3d(x, y, 0) scale(scale))
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isGesturing, setIsGesturing] = useState(false);

  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    scale: number;
    x: number;
    y: number;
    midX: number;
    midY: number;
  } | null>(null);
  const panStartRef = useRef<{
    x: number;
    y: number;
    tx: number;
    ty: number;
  } | null>(null);
  const lastTapRef = useRef<number>(0);

  const resetZoom = useCallback(() => {
    setTransform({ scale: 1, x: 0, y: 0 });
  }, []);

  const clampPan = useCallback((x: number, y: number, scale: number) => {
    if (scale <= 1) return { x: 0, y: 0 };
    const rect = stageRef.current?.getBoundingClientRect();
    const maxX = rect ? ((scale - 1) * rect.width) / 2 : 300;
    const maxY = rect ? ((scale - 1) * rect.height) / 2 : 300;
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  const closeLightbox = useCallback(() => {
    setFullscreenOpen(false);
    resetZoom();
    onCloseLightboxExternal?.();
  }, [onCloseLightboxExternal, resetZoom]);

  useModalA11y({
    isOpen: fullscreenOpen,
    containerRef: lightboxRef,
    onClose: closeLightbox,
  });

  // Sync external lightbox trigger
  useEffect(() => {
    if (typeof lightboxIdxExternal === "number" && lightboxIdxExternal >= 0) {
      setMode("angles");
      setActiveIdx(Math.min(lightboxIdxExternal, Math.max(0, imageSlides.length - 1)));
      resetZoom();
      setFullscreenOpen(true);
    }
  }, [lightboxIdxExternal, imageSlides.length, resetZoom]);

  // Arrow key navigation + next/prev image preloading when lightbox open
  useEffect(() => {
    if (!fullscreenOpen || imageSlides.length === 0) return;

    const preloadIndices = [
      (activeIdx + 1) % imageSlides.length,
      (activeIdx - 1 + imageSlides.length) % imageSlides.length,
    ];
    preloadIndices.forEach((idx) => {
      const slide = imageSlides[idx];
      if (slide?.url) {
        const img = new window.Image();
        img.src = slide.url;
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && imageSlides.length > 1) {
        e.preventDefault();
        resetZoom();
        setActiveIdx((i) => (i - 1 + imageSlides.length) % imageSlides.length);
      } else if (e.key === "ArrowRight" && imageSlides.length > 1) {
        e.preventDefault();
        resetZoom();
        setActiveIdx((i) => (i + 1) % imageSlides.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreenOpen, activeIdx, imageSlides, resetZoom]);

  const thumbRowRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Horizontally center active thumbnail inside thumbRow ONLY (never scroll the page vertically)
  useEffect(() => {
    const row = thumbRowRef.current;
    const el = thumbRefs.current[activeIdx];
    if (!row || !el) return;
    const targetLeft = el.offsetLeft - (row.clientWidth - el.clientWidth) / 2;
    row.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }, [activeIdx]);

  // Main gallery swipe gestures (1x horizontal slide)
  const swipeStartX = useRef<number | null>(null);
  const handleMainTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      swipeStartX.current = e.touches[0].clientX;
    }
  };
  const handleMainTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartX.current === null || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) > 42 && imageSlides.length > 1) {
      setActiveIdx((i) =>
        dx < 0 ? (i + 1) % imageSlides.length : (i - 1 + imageSlides.length) % imageSlides.length
      );
    }
  };

  // Lightbox Pointer Gestures: 2-finger pinch zoom + 1-finger pan or swipe + double-tap
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setIsGesturing(true);

    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      pinchStartRef.current = {
        dist,
        scale: transform.scale,
        x: transform.x,
        y: transform.y,
        midX: (pts[0].x + pts[1].x) / 2,
        midY: (pts[0].y + pts[1].y) / 2,
      };
      panStartRef.current = null;
    } else if (pointersRef.current.size === 1) {
      panStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        tx: transform.x,
        ty: transform.y,
      };
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      const ratio = dist / pinchStartRef.current.dist;
      const nextScale = Math.max(1, Math.min(4, pinchStartRef.current.scale * ratio));
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const dx = midX - pinchStartRef.current.midX;
      const dy = midY - pinchStartRef.current.midY;
      const clamped = clampPan(
        pinchStartRef.current.x + dx,
        pinchStartRef.current.y + dy,
        nextScale
      );
      setTransform({ scale: nextScale, x: clamped.x, y: clamped.y });
    } else if (pointersRef.current.size === 1 && panStartRef.current && transform.scale > 1) {
      const dx = e.clientX - panStartRef.current.x;
      const dy = e.clientY - panStartRef.current.y;
      const clamped = clampPan(
        panStartRef.current.tx + dx,
        panStartRef.current.ty + dy,
        transform.scale
      );
      setTransform((prev) => ({ ...prev, x: clamped.x, y: clamped.y }));
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = panStartRef.current;
    const wasSingle = pointersRef.current.size === 1;
    pointersRef.current.delete(e.pointerId);

    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }

    if (wasSingle && start) {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const movedDist = Math.hypot(dx, dy);

      if (movedDist < 10) {
        // Check double-tap to zoom in/out
        const now = Date.now();
        if (now - lastTapRef.current < 300) {
          lastTapRef.current = 0;
          if (transform.scale > 1) {
            resetZoom();
          } else {
            const rect = stageRef.current?.getBoundingClientRect();
            const offsetX = rect ? (rect.left + rect.width / 2 - e.clientX) * 1.1 : 0;
            const offsetY = rect ? (rect.top + rect.height / 2 - e.clientY) * 1.1 : 0;
            const clamped = clampPan(offsetX, offsetY, 2.4);
            setTransform({ scale: 2.4, x: clamped.x, y: clamped.y });
          }
        } else {
          lastTapRef.current = now;
        }
      } else if (transform.scale <= 1.05 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) && imageSlides.length > 1) {
        resetZoom();
        setActiveIdx((i) =>
          dx < 0 ? (i + 1) % imageSlides.length : (i - 1 + imageSlides.length) % imageSlides.length
        );
      }
    }

    if (pointersRef.current.size === 0) {
      panStartRef.current = null;
      setIsGesturing(false);
    }
  };

  // Video Slow-Mo State
  const [slowMo, setSlowMo] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeSlide = imageSlides[activeIdx] || imageSlides[0];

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
            onTouchStart={handleMainTouchStart}
            onTouchEnd={handleMainTouchEnd}
            className="relative aspect-[4/5] max-h-[62vh] w-full overflow-hidden rounded-xl bg-[#F4E4D8] sm:aspect-[3/4] sm:max-h-none"
          >
            <Image
              src={activeSlide.url}
              alt={`${activeLabel} - ${title}`}
              fill
              priority={activeIdx === 0}
              loading={activeIdx === 0 ? "eager" : "lazy"}
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="cursor-zoom-in object-cover object-top"
              onClick={() => setFullscreenOpen(true)}
            />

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

            <div className="absolute bottom-3 left-3 rounded-full bg-[#240B13]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#FBF3E8] backdrop-blur-sm sm:bottom-auto sm:top-3 sm:px-3.5 sm:py-1.5 sm:text-xs">
              {activeLabel}
            </div>

            <div className="absolute bottom-3 right-3 flex items-center gap-2 sm:bottom-auto sm:top-3">
              <span className="rounded-full bg-[#FBF3E8]/92 px-3 py-1 text-xs font-extrabold tabular-nums text-[#3B1C22] shadow-sm sm:py-1.5">
                {activeIdx + 1} / {imageSlides.length}
              </span>
            </div>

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
                  Inspect all {imageSlides.length} studio angles now—or request a live WhatsApp daylight video check below.
                </p>
                <button
                  type="button"
                  onClick={() => setMode("angles")}
                  className="m-tap mt-4 min-h-[42px] rounded-full bg-[#D1AE6E] px-5 py-2 text-xs font-extrabold text-[#2B0D14]"
                >
                  Back to All Looks
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dot indicators under gallery */}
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

      {/* Mode Switcher */}
      {videoItem && (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("angles")}
            className={`m-tap flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-bold sm:min-h-[46px] sm:rounded-xl sm:text-sm ${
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
            onClick={() => setMode("video")}
            className={`m-tap flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-bold sm:min-h-[46px] sm:rounded-xl sm:text-sm ${
              mode === "video"
                ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8]"
                : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
            }`}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Drape Video</span>
          </button>
        </div>
      )}

      {/* Thumbnails */}
      {imageSlides.length > 0 && (
        <div
          ref={thumbRowRef}
          className="m-no-scrollbar flex snap-x snap-mandatory flex-nowrap gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible"
        >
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
                <div className="relative h-[92px] w-full overflow-hidden rounded-lg bg-[#F4E4D8] sm:aspect-[3/4] sm:h-auto">
                  <Image
                    src={m.url}
                    alt={`${label} - ${title}`}
                    fill
                    loading="lazy"
                    sizes="90px"
                    className="object-cover object-top transition group-hover:scale-105"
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

      {/* Fullscreen Lightbox Portal (rendered at document.body z-[9999] so header/bars never overlap X button) */}
      {mounted &&
        fullscreenOpen &&
        activeSlide &&
        createPortal(
          <div
            ref={lightboxRef}
            tabIndex={-1}
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-[#1B090F]/95 p-4 sm:p-6 focus:outline-none"
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen saree gallery"
          >
            <div
              className="z-20 flex w-full max-w-5xl items-center justify-between gap-2 pt-[env(safe-area-inset-top,0px)]"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="rounded-full bg-[#3B1C22] px-3.5 py-2 text-xs font-bold tabular-nums text-[#FBF3E8] shadow">
                {activeLabel} ({activeIdx + 1}/{imageSlides.length})
              </span>

              <div className="flex items-center gap-2">
                {transform.scale > 1 && (
                  <button
                    type="button"
                    onClick={resetZoom}
                    aria-label="Reset zoom"
                    className="m-tap flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF3E8] text-[#3B1C22] shadow"
                  >
                    <RotateCcw className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setTransform((prev) =>
                      prev.scale > 1 ? { scale: 1, x: 0, y: 0 } : { scale: 2.2, x: 0, y: 0 }
                    )
                  }
                  aria-label={transform.scale > 1 ? "Zoom out" : "Zoom in"}
                  className="m-tap flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF3E8] text-[#3B1C22] shadow"
                >
                  {transform.scale > 1 ? (
                    <ZoomOut className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <ZoomIn className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close fullscreen"
                  className="m-tap flex h-11 items-center gap-1.5 rounded-full bg-[#FBF3E8] px-3.5 text-sm font-extrabold text-[#3B1C22] shadow"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                  <span className="hidden sm:inline">Close</span>
                </button>
              </div>
            </div>

            <div
              ref={stageRef}
              onClick={(e) => e.stopPropagation()}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              className="relative my-2 flex flex-1 w-full max-w-5xl touch-none select-none items-center justify-center overflow-hidden rounded-xl"
            >
              <div
                className={`relative h-full w-full ${
                  isGesturing ? "transition-none" : "transition-transform duration-200"
                }`}
                style={{
                  transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
                }}
              >
                <Image
                  src={activeSlide.url}
                  alt={`${activeLabel} - ${title}`}
                  fill
                  sizes="95vw"
                  draggable={false}
                  className="rounded-xl object-contain"
                />
              </div>
            </div>

            {imageSlides.length > 1 && (
              <div
                className="z-20 flex items-center gap-3 pb-[env(safe-area-inset-bottom,0px)]"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    resetZoom();
                    setActiveIdx(
                      (i) => (i - 1 + imageSlides.length) % imageSlides.length
                    );
                  }}
                  aria-label="Previous fullscreen photo"
                  className="m-tap min-h-[44px] rounded-full bg-[#FBF3E8] px-5 text-sm font-bold text-[#3B1C22] shadow"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetZoom();
                    setActiveIdx((i) => (i + 1) % imageSlides.length);
                  }}
                  aria-label="Next fullscreen photo"
                  className="m-tap min-h-[44px] rounded-full bg-[#FBF3E8] px-5 text-sm font-bold text-[#3B1C22] shadow"
                >
                  Next →
                </button>
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
