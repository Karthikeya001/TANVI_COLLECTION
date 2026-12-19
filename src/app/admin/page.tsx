import React from "react";
import type { Metadata } from "next";
import { AdminPortalClient } from "@/components/admin/AdminPortalClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminPortalClient />;
}
