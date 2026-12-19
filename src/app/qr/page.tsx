"use client";

import React from "react";
import { StoreShell } from "@/components/store/StoreShell";
import { BrandedQrCard } from "@/components/store/BrandedQrCard";

export default function QrPosterPage() {
  return (
    <StoreShell>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-8 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#A8864A]">
            Boutique Counter &amp; Shareable Poster
          </p>
          <h1 className="font-serif-tanvi mt-1 text-4xl font-semibold text-[#7B1E3A] sm:text-5xl">
            Branded Tanvi QR Poster
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-base text-[#7A5C5F]">
            Print this card for your boutique counter or share it on WhatsApp Status. Customers scan and explore every saree angle immediately.
          </p>
        </div>

        <BrandedQrCard />
      </div>
    </StoreShell>
  );
}
