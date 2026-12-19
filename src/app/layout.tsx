import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Mulish } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const mulish = Mulish({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Tanvi Collections — Saree QR Catalog & 1-Click WhatsApp",
  description:
    "Explore Tanvi Collections sarees with multi-angle realism, full measurements, 360° & 10x fabric zoom, and 1-click ordering on WhatsApp.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FBF3E8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${mulish.variable}`}>
      <body className="min-h-screen bg-[#FBF3E8] text-[#3B1C22] antialiased selection:bg-[#7B1E3A] selection:text-[#FBF3E8]">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
