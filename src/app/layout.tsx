import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Mulish } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { SiteLogoReveal } from "@/components/store/SiteLogoReveal";
import { getPublicSettings } from "@/lib/store";
import { BRAND_DEFAULTS, getSiteOrigin } from "@/lib/defaults";
import type { StoreSettingsDTO } from "@/lib/types";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const mulish = Mulish({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-mulish",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: {
    default: "Tanvi Collections — Saree QR Catalog & 1-Click WhatsApp",
    template: "%s — Tanvi Collections",
  },
  description:
    "Explore Tanvi Collections sarees with multi-angle studio photos, full measurements, and 1-click price & availability enquiry on WhatsApp.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FBF3E8",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialSettings: StoreSettingsDTO = {
    id: BRAND_DEFAULTS.id,
    brandName: BRAND_DEFAULTS.brandName,
    tagline: BRAND_DEFAULTS.tagline,
    whatsappNumber: BRAND_DEFAULTS.whatsappNumber,
    boutiqueCity: BRAND_DEFAULTS.boutiqueCity,
    instagramUrl: BRAND_DEFAULTS.instagramUrl,
    shippingInfo: BRAND_DEFAULTS.shippingInfo,
    returnsInfo: BRAND_DEFAULTS.returnsInfo,
    paymentInfo: BRAND_DEFAULTS.paymentInfo,
  };

  try {
    initialSettings = await getPublicSettings();
  } catch {
    // Graceful build-time / cold-start fallback
  }

  return (
    <html lang="en" className={`${cormorant.variable} ${mulish.variable}`}>
      <body className="min-h-screen bg-[#FBF3E8] text-[#3B1C22] antialiased selection:bg-[#7B1E3A] selection:text-[#FBF3E8]">
        <SiteLogoReveal />
        <CartProvider initialSettings={initialSettings}>{children}</CartProvider>
      </body>
    </html>
  );
}
