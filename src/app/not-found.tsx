import React from "react";
import Link from "next/link";
import { StoreShell } from "@/components/store/StoreShell";

export default function NotFoundPage() {
  return (
    <StoreShell>
      <div className="mx-auto max-w-xl px-4 py-16 text-center sm:py-24">
        <div className="tanvi-niche rounded-3xl p-8 sm:p-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#7D602B]">
            Tanvi Collections
          </p>
          <h1 className="font-serif-tanvi mt-2 text-4xl font-semibold text-[#7B1E3A] sm:text-5xl">
            Saree Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5F4347] sm:text-base">
            This drape may have been sold out or moved to a fresh collection. Explore all currently curated sarees below.
          </p>
          <Link
            href="/collections"
            className="m-tap mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#7B1E3A] px-7 text-sm font-bold text-[#FBF3E8] hover:bg-[#5A0F26]"
          >
            Browse All Collections →
          </Link>
        </div>
      </div>
    </StoreShell>
  );
}
