import React from "react";
import type { Metadata } from "next";
import { QrPosterClient } from "@/components/store/QrPosterClient";

export const metadata: Metadata = {
  title: "Branded QR Poster",
  description:
    "Download or print Tanvi Collections boutique QR poster for instant mobile catalog browsing and WhatsApp enquiry.",
};

export default function QrPosterPage() {
  return <QrPosterClient />;
}
