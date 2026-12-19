"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StoreShell } from "@/components/store/StoreShell";
import { WhatsAppComposer } from "@/components/cart/WhatsAppComposer";

export default function CartPage() {
  return (
    <StoreShell>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#7B1E3A] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Collections
            </Link>
            <h1 className="font-serif-tanvi mt-1 text-4xl font-semibold text-[#5A0F26]">
              Your Saree Bag &amp; 1-Click WhatsApp
            </h1>
          </div>
        </div>

        <WhatsAppComposer />
      </div>
    </StoreShell>
  );
}
