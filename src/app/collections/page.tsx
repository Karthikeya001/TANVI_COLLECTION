import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StoreShell } from "@/components/store/StoreShell";
import { StoreCatalogClient } from "@/components/store/StoreCatalogClient";
import { getCatalogData } from "@/lib/catalog-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "All Saree Collections",
  description:
    "Browse curated handloom and silk saree collections from Tanvi Collections and ask pricing directly on WhatsApp.",
};

export default async function CollectionsPage() {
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
