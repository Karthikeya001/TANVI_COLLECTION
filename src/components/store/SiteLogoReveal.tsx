"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  LOGO_REVEAL_FX,
  LOGO_REVEAL_LAYERS,
  LOGO_REVEAL_SPLASH_SRC,
} from "@/components/store/logoRevealAssets";

declare global {
  interface Window {
    tanviReveal?: {
      replay: () => void;
    };
  }
}

const EASE_OUT = "cubic-bezier(.22,.8,.25,1)";
const EASE_IN_OUT = "cubic-bezier(.65,0,.35,1)";

const KEYFRAMES: Record<string, Keyframe[]> = {
  fade: [{ opacity: 0 }, { opacity: 1 }],
  rise: [
    { opacity: 0, transform: "translateY(2.5%) scale(1.03)", filter: "blur(12px)" },
    { opacity: 1, transform: "none", filter: "blur(0)" },
  ],
  star: [
    { opacity: 0, transform: "scale(.4) rotate(-20deg)" },
    { opacity: 1, transform: "scale(1.15)", offset: 0.6 },
    { opacity: 1, transform: "none" },
  ],
  soft: [
    { opacity: 0, transform: "scale(.94)" },
    { opacity: 1, transform: "none" },
  ],
  write: [
    { opacity: 1, "--p": "-12%" } as unknown as Keyframe,
    { opacity: 1, "--p": "100%" } as unknown as Keyframe,
  ],
  rise2: [{ opacity: 0, transform: "translateY(15%)" }, { opacity: 1, transform: "none" }],
  wipe: [
    { opacity: 1, clipPath: "inset(0 100% 0 0)" },
    { opacity: 1, clipPath: "inset(0)" },
  ],
  grow: [
    { opacity: 1, clipPath: "inset(100% 0 0 0)" },
    { opacity: 1, clipPath: "inset(0)" },
  ],
  slide: [{ opacity: 0, transform: "translate(10%,4%)" }, { opacity: 1, transform: "none" }],
};

export function SiteLogoReveal() {
  const pathname = usePathname();
  const isExcluded = pathname?.startsWith("/admin") || pathname?.startsWith("/qr");

  const [mounted, setMounted] = useState(true);
  const [fading, setFading] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const splashRef = useRef<HTMLImageElement | null>(null);
  const starRef = useRef<SVGSVGElement | null>(null);
  const headRef = useRef<HTMLDivElement | null>(null);
  const penRef = useRef<HTMLDivElement | null>(null);
  const rgRef = useRef<SVGCircleElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<Record<string, HTMLImageElement | null>>({});

  const autoDismissTimerRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (autoDismissTimerRef.current !== null) {
      window.clearTimeout(autoDismissTimerRef.current);
      autoDismissTimerRef.current = null;
    }
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }, []);

  const dismiss = useCallback(() => {
    clearTimers();
    setFading(true);
    unmountTimerRef.current = window.setTimeout(() => {
      setMounted(false);
    }, 450);
  }, [clearTimers]);

  const play = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;

    clearTimers();
    setFading(false);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.getAnimations({ subtree: true }).forEach((anim) => anim.cancel());

    const animateEl = (
      el: Element | null,
      kf: Keyframe[],
      delaySec: number,
      durSec: number,
      easing?: string,
      extra?: KeyframeAnimationOptions
    ) => {
      if (!el) return;
      el.animate(
        kf,
        Object.assign(
          {
            delay: reducedMotion ? 0 : delaySec * 1000,
            duration: reducedMotion ? 1 : durSec * 1000,
            easing: easing || EASE_OUT,
            fill: "both" as FillMode,
          },
          extra
        )
      );
    };

    animateEl(
      splashRef.current,
      [
        { opacity: 0, transform: "scale(.15)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      0,
      2.2,
      "cubic-bezier(.2,.7,.2,1)"
    );

    animateEl(
      starRef.current,
      [
        { opacity: 0, transform: "scale(.2) rotate(-30deg)" },
        { opacity: 1, transform: "scale(1) rotate(0)", offset: 0.45 },
        { opacity: 1, transform: "scale(1) rotate(0)", offset: 0.7 },
        { opacity: 0, transform: "scale(.5)" },
      ],
      0.3,
      1.9,
      "ease-in-out"
    );

    const rd = 1.9;
    const rs = 1.2;
    animateEl(
      headRef.current,
      [
        { opacity: 1, transform: "rotate(0)" },
        { opacity: 1, transform: "rotate(360deg)", offset: 0.96 },
        { opacity: 0, transform: "rotate(360deg)" },
      ],
      rs,
      rd + 0.1,
      EASE_IN_OUT
    );

    for (const layer of LOGO_REVEAL_LAYERS) {
      const k = layer.k;
      const el = layerRefs.current[k];
      if (!el) continue;

      if (k === "ring") {
        animateEl(
          el,
          [
            { opacity: 1, "--a": "-2deg" } as unknown as Keyframe,
            { opacity: 1, "--a": "361deg" } as unknown as Keyframe,
          ],
          rs,
          rd,
          EASE_IN_OUT
        );
        continue;
      }

      const [fxName, delaySec, durSec] = LOGO_REVEAL_FX[k] || ["fade", 1, 1];
      const kf = KEYFRAMES[fxName] || KEYFRAMES.fade;
      animateEl(
        el,
        kf,
        delaySec,
        durSec,
        fxName === "write" ? "cubic-bezier(.5,0,.3,1)" : EASE_OUT
      );

      if (fxName === "star" && !reducedMotion) {
        animateEl(
          el,
          [
            { filter: "drop-shadow(0 0 0 rgba(240,190,80,0))" },
            { filter: "drop-shadow(0 0 7px rgba(240,190,80,.95))" },
          ],
          delaySec + durSec + 0.4 + Math.random() * 0.8,
          1.3,
          "ease-in-out",
          { iterations: Infinity, direction: "alternate" }
        );
      }
    }

    animateEl(
      penRef.current,
      [
        { opacity: 0, left: "10%", top: "55%" },
        { opacity: 1, left: "22%", top: "50%", offset: 0.1 },
        { opacity: 1, left: "52%", top: "54%", offset: 0.5 },
        { opacity: 1, left: "80%", top: "49%", offset: 0.9 },
        { opacity: 0, left: "93%", top: "50%" },
      ],
      4.0,
      1.7,
      "cubic-bezier(.5,0,.3,1)"
    );

    animateEl(
      rgRef.current,
      [
        { opacity: 0, strokeDashoffset: 0 },
        { opacity: 0.9, offset: 0.2 },
        { opacity: 0.9, offset: 0.8 },
        { opacity: 0, strokeDashoffset: -1 },
      ],
      6.9,
      1.5,
      "ease-in-out"
    );

    animateEl(
      sheenRef.current,
      [
        { opacity: 0, backgroundPosition: "130% 0" },
        { opacity: 1, offset: 0.25 },
        { opacity: 1, offset: 0.75 },
        { opacity: 0, backgroundPosition: "-30% 0" },
      ],
      7.0,
      1.4,
      "ease-in-out"
    );

    autoDismissTimerRef.current = window.setTimeout(dismiss, reducedMotion ? 900 : 8700);
  }, [clearTimers, dismiss]);

  useEffect(() => {
    if (isExcluded || !mounted) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isExcluded, mounted]);

  useEffect(() => {
    if (isExcluded || !mounted) return;

    play();
    window.tanviReveal = { replay: play };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimers();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [clearTimers, dismiss, isExcluded, mounted, play]);

  if (isExcluded || !mounted) {
    return null;
  }

  return (
    <div
      id="tanvi-logo-reveal-overlay"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f7f2e0] transition-opacity duration-[450ms] ease-[var(--ease-tanvi)] ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-label="Tanvi Collections Intro"
    >
      <div
        ref={rootRef}
        className="tl"
        id="tl"
        role="img"
        aria-label="Tanvi Collections - Wear your vibe"
        onClick={play}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={splashRef} className="tl-splash" src={LOGO_REVEAL_SPLASH_SRC} alt="" />
        <div className="tl-box">
          <div className="tl-lay">
            {LOGO_REVEAL_LAYERS.map((layer) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={layer.k}
                ref={(el) => {
                  layerRefs.current[layer.k] = el;
                }}
                src={layer.src}
                alt=""
                className={layer.k === "title" ? "wr" : layer.k === "ring" ? "rn" : undefined}
                style={{
                  position: "absolute",
                  left: `${layer.x}%`,
                  top: `${layer.y}%`,
                  width: `${layer.w}%`,
                  height: `${layer.h}%`,
                  opacity: 0,
                }}
              />
            ))}
          </div>
          <svg className="tl-svg" viewBox="0 0 1254 1254">
            <defs>
              <linearGradient id="tlg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#c39346" />
                <stop offset=".5" stopColor="#e9cd88" />
                <stop offset="1" stopColor="#ad7d37" />
              </linearGradient>
            </defs>
            <g fill="none" transform="rotate(-90 627.0 627.0)">
              <circle
                ref={rgRef}
                className="rg"
                cx="627.0"
                cy="627.0"
                r="585.6"
                pathLength="1"
                stroke="#fff0b0"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray=".13 .87"
                opacity="0"
                style={{ filter: "blur(7px)" }}
              />
            </g>
          </svg>
          <div ref={headRef} className="tl-head">
            <div className="tl-hg" />
          </div>
          <div ref={penRef} className="tl-pen" />
          <div ref={sheenRef} className="tl-sheen" />
        </div>
        <svg ref={starRef} className="tl-star" viewBox="-70 -70 140 140">
          <defs>
            <radialGradient id="tls">
              <stop offset="0" stopColor="#fff8d6" />
              <stop offset=".5" stopColor="#e9c46a" />
              <stop offset="1" stopColor="#d4a24c" />
            </radialGradient>
          </defs>
          <path
            d="M0-64C4-16 16-4 64 0 16 4 4 16 0 64-4 16-16 4-64 0-16-4-4-16 0-64Z"
            fill="url(#tls)"
            style={{ filter: "drop-shadow(0 0 8px rgba(240,200,100,.9))" }}
          />
        </svg>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismiss();
        }}
        aria-label="Skip intro and view sarees"
        className="m-tap mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#a8864a]/50 bg-[#fffaf3]/90 px-5 py-2 text-xs font-semibold tracking-wide text-[#7b1e3a] shadow-sm hover:bg-[#7b1e3a] hover:text-[#fbf3e8]"
      >
        Skip to Collections →
      </button>
    </div>
  );
}
