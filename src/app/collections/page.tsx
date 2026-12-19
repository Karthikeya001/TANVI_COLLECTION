import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StoreShell } from "@/components/store/StoreShell";
import { StoreCatalogClient } from "@/components/store/StoreCatalogClient";
import { getCatalogData } from "@/lib/catalog-queries";
import CollectionsLoading from "./loading";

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
      <Suspense fallback={<CollectionsLoading />}>
        <StoreCatalogClient
          initialCollections={collections}
          initialSarees={sarees}
        />
      </Suspense>
    </StoreShell>
  );
}
