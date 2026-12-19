"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Grid,
  Heart,
  MessageCircle,
  QrCode,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";

export function StoreShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { totalItems, savedIds, openDrawer, settings } = useCart();

  const directWaUrl = `https://wa.me/${settings.whatsappNumber.replace(
    /[^\d]/g,
    ""
  )}?text=${encodeURIComponent(
    "Namaste Tanvi Collections! I am browsing your QR Saree Catalog and would like help choosing a saree."
  )}`;

  return (
    <div className="min-h-screen bg-[#FBF3E8] pb-24 md:pb-10">
      {/* Sticky Header matching Tanvi Collections.html */}
      <header className="sticky top-0 z-40 border-b border-[#A8864A]/35 bg-[#FBF3E8]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/collections" className="flex items-center gap-3">
            <img
              src="/images/tanvi-logo.webp"
              alt="Tanvi Collections"
              className="h-11 w-11 rounded-full border border-[#A8864A]/50 object-cover shadow-sm sm:h-12 sm:w-12"
            />
            <div>
              <span className="font-serif-tanvi block text-xl font-bold leading-none text-[#7B1E3A] sm:text-2xl">
                {settings.brandName}
              </span>
              <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8864A]">
                {settings.tagline}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-bold text-[#3B1C22] md:flex">
            <Link
              href="/collections"
              className={`transition hover:text-[#7B1E3A] ${
                pathname === "/" || pathname.startsWith("/collections")
                  ? "text-[#7B1E3A] underline decoration-[#A8864A] decoration-2 underline-offset-8"
                  : ""
              }`}
            >
              All Collections
            </Link>
            <Link
              href="/qr"
              className={`transition hover:text-[#7B1E3A] ${
                pathname.startsWith("/qr")
                  ? "text-[#7B1E3A] underline decoration-[#A8864A] decoration-2 underline-offset-8"
                  : ""
              }`}
            >
              QR Poster
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-[#7A5C5F] transition hover:text-[#7B1E3A]"
            >
              <ShieldCheck className="h-4 w-4 text-[#A8864A]" />
              Admin
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex items-center gap-2 rounded-full border border-[#7B1E3A] bg-[#FFFAF3] px-3.5 py-2 text-sm font-bold text-[#7B1E3A] shadow-sm transition hover:bg-[#F3E0D6] sm:px-4"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Saree Bag</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#7B1E3A] px-1.5 text-xs font-extrabold text-[#FBF3E8]">
                {totalItems}
              </span>
            </button>

            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#187A43] px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#136336] sm:px-4"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* Boutique Maroon Footer */}
      <footer className="mt-16 border-t border-[#D1AE6E]/40 bg-[#3A121F] px-4 py-10 text-[#EAD7CC] sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <img
              src="/images/tanvi-logo.webp"
              alt="Tanvi Collections"
              className="h-14 w-14 rounded-full border border-[#D1AE6E]/55"
            />
            <div>
              <p className="font-serif-tanvi text-2xl font-semibold text-[#FBF3E8]">
                {settings.brandName}
              </p>
              <p className="text-sm text-[#C8A99D]">
                {settings.boutiqueCity} • Scan • Inspect • 1-Click WhatsApp
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-5 text-sm font-semibold">
            <Link href="/collections" className="hover:text-[#D1AE6E]">
              Collections
            </Link>
            <Link href="/cart" className="hover:text-[#D1AE6E]">
              Saree Bag ({totalItems})
            </Link>
            <Link href="/qr" className="hover:text-[#D1AE6E]">
              Boutique QR
            </Link>
            <Link href="/admin" className="hover:text-[#D1AE6E]">
              Owner Admin
            </Link>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D1AE6E]"
            >
              Instagram
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-[#A8864A]/40 bg-[#FBF3E8]/98 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-8px_24px_rgba(59,28,34,0.08)] backdrop-blur-md md:hidden"
      >
        <Link
          href="/collections"
          className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-bold ${
            pathname === "/" || pathname.startsWith("/collections")
              ? "text-[#7B1E3A]"
              : "text-[#7A5C5F]"
          }`}
        >
          <Grid className="h-5 w-5" />
          <span>Catalog</span>
        </Link>
        <Link
          href="/collections?saved=1"
          className="relative flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-bold text-[#7A5C5F]"
        >
          <Heart className="h-5 w-5" />
          <span>Saved ({savedIds.length})</span>
        </Link>
        <Link
          href="/cart"
          className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-bold ${
            pathname === "/cart" ? "text-[#7B1E3A]" : "text-[#7A5C5F]"
          }`}
        >
          <div className="relative">
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#7B1E3A] px-1 text-[10px] font-extrabold text-[#FBF3E8]">
                {totalItems}
              </span>
            )}
          </div>
          <span>Bag</span>
        </Link>
        <Link
          href="/qr"
          className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-bold ${
            pathname === "/qr" ? "text-[#7B1E3A]" : "text-[#7A5C5F]"
          }`}
        >
          <QrCode className="h-5 w-5" />
          <span>QR Code</span>
        </Link>
      </nav>

      <CartDrawer />
    </div>
  );
}
