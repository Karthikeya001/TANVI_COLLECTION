import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StoreShell } from "@/components/store/StoreShell";
import { StoreCatalogClient } from "@/components/store/StoreCatalogClient";
import { getCatalogData } from "@/lib/catalog-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Saree Collections",
  description:
    "Browse Kanjivaram, Checked Peacock, Kota, and Royal Brocade sarees with multi-angle studio photos and 1-click WhatsApp price enquiry.",
};

export default async function HomePage() {
  const { collections, sarees } = await getCatalogData();

  return (
    <StoreShell>
      <Suspense fallback={<div className="p-10 text-center">Loading Tanvi Collections...</div>}>
        <StoreCatalogClient
          initialCollections={collections}
          initialSarees={sarees}
        />
      </Suspense>
    </StoreShell>
  );
}
