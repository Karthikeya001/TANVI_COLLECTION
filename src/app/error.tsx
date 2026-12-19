"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF3E8] px-4 py-16 text-center text-[#3B1C22]">
      <div className="tanvi-niche max-w-md rounded-3xl p-8">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#7D602B]">
          Tanvi Collections
        </p>
        <h1 className="font-serif-tanvi mt-2 text-3xl font-semibold text-[#7B1E3A]">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-[#5F4347]">
          Please tap retry below or return to our saree catalog.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="m-tap min-h-[46px] rounded-full bg-[#7B1E3A] px-6 text-sm font-bold text-[#FBF3E8] hover:bg-[#5A0F26]"
          >
            Try Again
          </button>
          <Link
            href="/collections"
            className="m-tap inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#7B1E3A] bg-[#FFFAF3] px-6 text-sm font-bold text-[#7B1E3A]"
          >
            All Collections
          </Link>
        </div>
      </div>
    </div>
  );
}
