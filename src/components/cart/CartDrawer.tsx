"use client";

import React, { useRef } from "react";
import { X } from "lucide-react";
import { useCart } from "./CartProvider";
import { WhatsAppComposer } from "./WhatsAppComposer";
import { useModalA11y } from "@/lib/use-modal-a11y";

export function CartDrawer() {
  const { isDrawerOpen, closeDrawer, totalItems } = useCart();
  const panelRef = useRef<HTMLDivElement | null>(null);

  useModalA11y({
    isOpen: isDrawerOpen,
    containerRef: panelRef,
    onClose: closeDrawer,
  });

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3B1C22]/55 backdrop-blur-sm"
      onClick={closeDrawer}
      role="dialog"
      aria-modal="true"
      aria-label="Your Saree Cart"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="flex h-full w-full max-w-lg flex-col border-l border-[#A8864A]/45 bg-[#FBF3E8] shadow-2xl focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#A8864A]/35 bg-[#FFFAF3] px-5 py-4">
          <div>
            <h2 className="font-serif-tanvi text-2xl font-bold text-[#7B1E3A]">
              Your Saree Bag ({totalItems})
            </h2>
            <p className="text-xs font-semibold text-[#5F4347]">
              Review items, tap questions &amp; ask price on WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#A8864A]/40 bg-[#FBF3E8] text-[#3B1C22] transition hover:bg-[#F3E0D6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          <WhatsAppComposer onContinueShopping={closeDrawer} compact />
        </div>
      </div>
    </div>
  );
}
