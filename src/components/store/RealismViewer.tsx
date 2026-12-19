"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Images,
  Maximize2,
  Play,
  RotateCw,
  Search,
  X,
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
}: {
  title: string;
  media: SareeMediaDTO[];
}) {
  const imageSlides = useMemo(
    () =>
      media.filter(
        (m) => m.mediaType === "IMAGE" && m.slot !== "SPIN_GIF"
      ),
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
    () => media.find((m) => m.slot === "CLOSEUP") || imageSlides[imageSlides.length - 1],
    [media, imageSlides]
  );

  // Ordered scrub sequence for 360 drag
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

  // 360 Interactive Drag State
  const [spinModeType, setSpinModeType] = useState<"gif" | "scrub">(
    spinGif ? "gif" : "scrub"
  );
  const [scrubProgress, setScrubProgress] = useState(0); // 0..100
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

  const updateLoupeFromClient = (el: HTMLElement, clientX: number, clientY: number) => {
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

  return (
    <div className="space-y-4">
      {/* Mode Switcher — Big, Clear & High-Contrast */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setMode("angles")}
          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition ${
            mode === "angles"
              ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8] shadow-sm"
              : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
          }`}
        >
          <Images className="h-4 w-4" />
          <span>All Looks ({imageSlides.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setMode("360")}
          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition ${
            mode === "360"
              ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8] shadow-sm"
              : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
          }`}
        >
          <RotateCw className="h-4 w-4" />
          <span>360° Rotate</span>
        </button>

        <button
          type="button"
          onClick={() => setMode("zoom")}
          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition ${
            mode === "zoom"
              ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8] shadow-sm"
              : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
          }`}
        >
          <Search className="h-4 w-4" />
          <span>10x Zari Zoom</span>
        </button>

        <button
          type="button"
          onClick={() => setMode("video")}
          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition ${
            mode === "video"
              ? "border-[#7B1E3A] bg-[#7B1E3A] text-[#FBF3E8] shadow-sm"
              : "border-[#A8864A]/45 bg-[#FFFAF3] text-[#3B1C22] hover:bg-[#F3E0D6]"
          }`}
        >
          <Play className="h-4 w-4" />
          <span>Drape Video</span>
        </button>
      </div>

      {/* Main Viewport */}
      <div className="tanvi-niche overflow-hidden rounded-2xl p-2 sm:p-2.5">
        {mode === "angles" && activeSlide && (
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F4E4D8]">
            <img
              src={activeSlide.url}
              alt={`${title} - ${activeSlide.label || SLOT_LABELS[activeSlide.slot] || activeSlide.slot}`}
              className="h-full w-full cursor-zoom-in object-cover object-top"
              onClick={() => setFullscreenOpen(true)}
            />

            {/* Top Badges */}
            <div className="absolute left-3 top-3 rounded-full bg-[#3B1C22]/85 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FBF3E8] backdrop-blur-sm">
              {activeSlide.label || SLOT_LABELS[activeSlide.slot] || activeSlide.slot}
            </div>
            <div className="absolute right-3 top-3 rounded-full bg-[#FBF3E8]/92 px-3 py-1.5 text-xs font-extrabold text-[#3B1C22] shadow">
              {activeIdx + 1} / {imageSlides.length}
            </div>

            {/* Prev / Next Arrows */}
            {imageSlides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((i) => (i - 1 + imageSlides.length) % imageSlides.length)
                  }
                  aria-label="Previous look"
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#FBF3E8]/90 text-[#3B1C22] shadow-lg transition hover:bg-[#7B1E3A] hover:text-[#FBF3E8]"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIdx((i) => (i + 1) % imageSlides.length)}
                  aria-label="Next look"
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#FBF3E8]/90 text-[#3B1C22] shadow-lg transition hover:bg-[#7B1E3A] hover:text-[#FBF3E8]"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            {/* Full Screen Button */}
            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#3B1C22]/85 px-4 py-2 text-xs font-bold text-[#FBF3E8] shadow-md backdrop-blur-sm transition hover:bg-[#7B1E3A]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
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
                  className={`rounded-full px-4 py-1.5 text-xs font-bold ${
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
                  className={`rounded-full px-4 py-1.5 text-xs font-bold ${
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
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F4E4D8]">
                <img
                  src={spinGif.url}
                  alt={`${title} 360 turntable`}
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#3B1C22]/85 px-4 py-1.5 text-xs font-bold text-[#FBF3E8] backdrop-blur-sm">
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
                  className="relative aspect-[3/4] w-full cursor-ew-resize touch-none select-none overflow-hidden rounded-xl bg-[#F4E4D8]"
                >
                  {activeScrubSlide && (
                    <img
                      src={activeScrubSlide.url}
                      alt={activeScrubSlide.label || "360 view"}
                      draggable={false}
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                  <div className="absolute left-3 top-3 rounded-full bg-[#3B1C22]/85 px-3 py-1.5 text-xs font-bold text-[#FBF3E8]">
                    {activeScrubSlide?.label || SLOT_LABELS[activeScrubSlide?.slot || ""] || "Angle"} •{" "}
                    {Math.round((scrubProgress / 100) * 360)}°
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
              onMouseMove={(e) => updateLoupeFromClient(e.currentTarget, e.clientX, e.clientY)}
              onTouchStart={(e) => {
                setLoupeActive(true);
                if (e.touches[0]) {
                  updateLoupeFromClient(e.currentTarget, e.touches[0].clientX, e.touches[0].clientY);
                }
              }}
              onTouchMove={(e) => {
                if (e.touches[0]) {
                  updateLoupeFromClient(e.currentTarget, e.touches[0].clientX, e.touches[0].clientY);
                }
              }}
              className="relative aspect-[3/4] w-full cursor-crosshair touch-none overflow-hidden rounded-xl bg-[#F4E4D8]"
            >
              <img
                src={closeupItem.url}
                alt={`${title} 10x fabric weave and zari border`}
                className="h-full w-full object-cover transition-transform duration-150"
                style={{
                  transform: loupeActive ? `scale(${zoomLevel})` : "scale(1.15)",
                  transformOrigin: `${loupePos.x}% ${loupePos.y}%`,
                }}
              />
              <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#3B1C22]/85 px-3.5 py-1.5 text-xs font-bold text-[#FBF3E8]">
                10x Fabric &amp; Zari Inspection • Move cursor / finger to inspect weave
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
              <span className="text-xs font-bold text-[#7A5C5F]">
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
                    className={`rounded-full px-3.5 py-1 text-xs font-bold ${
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
          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#2C1118]">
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
                  className="absolute right-3 top-3 rounded-full bg-[#3B1C22]/90 px-3.5 py-1.5 text-xs font-bold text-[#FBF3E8] shadow"
                >
                  {slowMo ? "0.5x Slow-Mo (On)" : "1x Speed • Tap for Slow-Mo"}
                </button>
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[#FBF3E8]">
                <Play className="mb-3 h-12 w-12 text-[#D1AE6E]" />
                <h4 className="font-serif-tanvi text-2xl font-semibold">
                  Real Motion Drape Video Coming Soon
                </h4>
                <p className="mt-2 max-w-xs text-sm text-[#EAD7CC]">
                  You can inspect all {imageSlides.length} studio angles,{" "}
                  {spinGif ? "the 360° turntable," : "360° rotate,"} and 10x zari zoom right now — or request a live WhatsApp video check in 1 tap below!
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMode("360")}
                    className="rounded-full bg-[#D1AE6E] px-4 py-2 text-xs font-extrabold text-[#2B0D14]"
                  >
                    Open 360° Rotate
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("zoom")}
                    className="rounded-full border border-[#D1AE6E]/60 px-4 py-2 text-xs font-bold text-[#FBF3E8]"
                  >
                    Open 10x Zari Zoom
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Labeled Angle Thumbnail Strip */}
      {imageSlides.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {imageSlides.map((m, idx) => {
            const selected = mode === "angles" && activeIdx === idx;
            const label = m.label || SLOT_LABELS[m.slot] || m.slot;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode("angles");
                  setActiveIdx(idx);
                }}
                className={`group overflow-hidden rounded-xl border p-1 text-left transition ${
                  selected
                    ? "border-2 border-[#7B1E3A] bg-[#F3E0D6] shadow-sm"
                    : "border-[#A8864A]/35 bg-[#FFFAF3] hover:border-[#7B1E3A]/60"
                }`}
              >
                <div className="aspect-[3/4] overflow-hidden rounded-lg bg-[#F4E4D8]">
                  <img
                    src={m.url}
                    alt={label}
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

      {/* Fullscreen Lightbox Modal */}
      {fullscreenOpen && activeSlide && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1B090F]/95 p-4"
          onClick={() => setFullscreenOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setFullscreenOpen(false)}
            aria-label="Close fullscreen"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF3E8] text-[#3B1C22]"
          >
            <X className="h-6 w-6" />
          </button>

          <img
            src={activeSlide.url}
            alt={activeSlide.label || title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-auto max-w-full rounded-xl object-contain"
          />

          <div
            className="mt-4 flex items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setActiveIdx((i) => (i - 1 + imageSlides.length) % imageSlides.length)
              }
              className="rounded-full bg-[#FBF3E8] px-4 py-2 text-sm font-bold text-[#3B1C22]"
            >
              ← Prev
            </button>
            <span className="text-sm font-bold text-[#FBF3E8]">
              {activeSlide.label || SLOT_LABELS[activeSlide.slot] || activeSlide.slot} ({activeIdx + 1}/{imageSlides.length})
            </span>
            <button
              type="button"
              onClick={() => setActiveIdx((i) => (i + 1) % imageSlides.length)}
              className="rounded-full bg-[#FBF3E8] px-4 py-2 text-sm font-bold text-[#3B1C22]"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
