import React, { Suspense } from "react";
import { StoreShell } from "@/components/store/StoreShell";
import { StoreCatalogClient } from "@/components/store/StoreCatalogClient";
import { getCatalogData } from "@/lib/catalog-queries";

export const dynamic = "force-dynamic";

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
