"use client";

import React, { useEffect, useState } from "react";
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
  const [scrolled, setScrolled] = useState(false);

  const isDetailPage = pathname.startsWith("/saree/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const directWaUrl = `https://wa.me/${settings.whatsappNumber.replace(
    /[^\d]/g,
    ""
  )}?text=${encodeURIComponent(
    "Namaste Tanvi Collections! I am browsing your QR Saree Catalog and would like help choosing a saree."
  )}`;

  const isCatalogActive = pathname === "/" || pathname.startsWith("/collections");
  const isCartActive = pathname === "/cart";
  const isQrActive = pathname === "/qr";

  return (
    <div
      className={`min-h-screen bg-[#FBF3E8] md:pb-10 ${
        isDetailPage
          ? "pb-[calc(76px+env(safe-area-inset-bottom,0px)+16px)]"
          : "pb-[calc(64px+env(safe-area-inset-bottom,0px)+16px)]"
      }`}
    >
      {/* Compact Sticky Header (~56px mobile) */}
      <header
        className={`sticky top-0 z-40 border-b border-[#A8864A]/35 bg-[#FBF3E8]/95 backdrop-blur-md transition-shadow duration-200 ${
          scrolled ? "shadow-[0_6px_20px_rgba(59,28,34,0.08)]" : ""
        }`}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-auto sm:gap-3 sm:px-6 sm:py-3">
          <Link
            href="/collections"
            aria-label="Tanvi Collections home"
            className="flex min-w-0 items-center gap-2.5 sm:gap-3"
          >
            <img
              src="/images/tanvi-logo.webp"
              alt="Tanvi Collections"
              className="h-9 w-9 shrink-0 rounded-full border border-[#A8864A]/50 object-cover shadow-sm sm:h-12 sm:w-12"
            />
            <div className="min-w-0">
              <span className="font-serif-tanvi block truncate text-lg font-bold leading-none text-[#7B1E3A] sm:text-2xl">
                {settings.brandName}
              </span>
              <span className="mt-0.5 hidden truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D602B] min-[380px]:block">
                {settings.tagline}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-bold text-[#3B1C22] md:flex">
            <Link
              href="/collections"
              className={`transition hover:text-[#7B1E3A] ${
                isCatalogActive
                  ? "text-[#7B1E3A] underline decoration-[#A8864A] decoration-2 underline-offset-8"
                  : ""
              }`}
            >
              All Collections
            </Link>
            <Link
              href="/qr"
              className={`transition hover:text-[#7B1E3A] ${
                isQrActive
                  ? "text-[#7B1E3A] underline decoration-[#A8864A] decoration-2 underline-offset-8"
                  : ""
              }`}
            >
              QR Poster
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-[#5F4347] transition hover:text-[#7B1E3A]"
            >
              <ShieldCheck className="h-4 w-4 text-[#A8864A]" />
              Admin
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open Saree Bag (${totalItems} items)`}
              className="m-tap relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-[#7B1E3A] bg-[#FFFAF3] px-3 text-sm font-bold text-[#7B1E3A] sm:min-h-[42px] sm:px-4"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Saree Bag</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#7B1E3A] px-1.5 text-xs font-extrabold tabular-nums text-[#FBF3E8]">
                {totalItems}
              </span>
            </button>

            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp with Tanvi Collections"
              className="m-tap inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-[#187A43] px-3 text-sm font-bold text-white hover:bg-[#136336] sm:min-h-[42px] sm:px-4"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* Boutique Maroon Footer (stacked cleanly on <= 480px) */}
      <footer className="mt-12 border-t border-[#D1AE6E]/40 bg-[#3A121F] px-4 py-8 text-[#EAD7CC] sm:mt-16 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <img
                src="/images/tanvi-logo.webp"
                alt="Tanvi Collections"
                className="h-12 w-12 rounded-full border border-[#D1AE6E]/55 sm:h-14 sm:w-14"
              />
              <div>
                <p className="font-serif-tanvi text-2xl font-semibold text-[#FBF3E8]">
                  {settings.brandName}
                </p>
                <p className="text-sm text-[#DFC5B8]">
                  {settings.boutiqueCity} · {settings.tagline}
                </p>
              </div>
            </div>

            {/* 2-col 44px tap rows on mobile, horizontal wrap on desktop */}
            <div className="grid w-full grid-cols-2 gap-x-4 gap-y-1 text-sm font-semibold sm:flex sm:w-auto sm:flex-wrap sm:gap-5">
              <Link
                href="/collections"
                className="flex min-h-[44px] items-center hover:text-[#D1AE6E] sm:min-h-0"
              >
                Collections
              </Link>
              <Link
                href="/cart"
                className="flex min-h-[44px] items-center hover:text-[#D1AE6E] sm:min-h-0"
              >
                Saree Bag ({totalItems})
              </Link>
              <Link
                href="/qr"
                className="flex min-h-[44px] items-center hover:text-[#D1AE6E] sm:min-h-0"
              >
                Boutique QR
              </Link>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center hover:text-[#D1AE6E] sm:min-h-0"
              >
                Instagram
              </a>
              <Link
                href="/admin"
                className="col-span-2 mt-2 flex min-h-[44px] items-center border-t border-[#D1AE6E]/15 pt-2 text-xs text-[#C8A99D] hover:text-[#D1AE6E] sm:col-span-1 sm:mt-0 sm:min-h-0 sm:border-0 sm:pt-0 sm:text-sm"
              >
                Owner Admin
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (hidden on /saree/[slug] where Sticky Purchase Bar lives) */}
      {!isDetailPage && (
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-[#A8864A]/40 bg-[#FBF3E8]/95 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-6px_20px_rgba(59,28,34,0.08)] backdrop-blur-md md:hidden"
        >
          <Link
            href="/collections"
            aria-label="Catalog"
            className={`m-tap relative flex min-h-[56px] flex-col items-center justify-center gap-1 py-2 text-xs font-bold ${
              isCatalogActive ? "text-[#7B1E3A]" : "text-[#5F4347]"
            }`}
          >
            {isCatalogActive && (
              <span className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[#7B1E3A]" />
            )}
            <Grid className="h-5 w-5" aria-hidden="true" />
            <span>Catalog</span>
          </Link>

          <Link
            href="/collections?saved=1"
            aria-label={`Saved sarees (${savedIds.length})`}
            className="m-tap relative flex min-h-[56px] flex-col items-center justify-center gap-1 py-2 text-xs font-bold text-[#5F4347]"
          >
            <div className="relative">
              <Heart className="h-5 w-5" aria-hidden="true" />
              {savedIds.length > 0 && (
                <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#7B1E3A] px-1 text-[10px] font-extrabold tabular-nums text-[#FBF3E8]">
                  {savedIds.length}
                </span>
              )}
            </div>
            <span>Saved</span>
          </Link>

          <Link
            href="/cart"
            aria-label={`Saree Bag (${totalItems})`}
            className={`m-tap relative flex min-h-[56px] flex-col items-center justify-center gap-1 py-2 text-xs font-bold ${
              isCartActive ? "text-[#7B1E3A]" : "text-[#5F4347]"
            }`}
          >
            {isCartActive && (
              <span className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[#7B1E3A]" />
            )}
            <div className="relative">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#7B1E3A] px-1 text-[10px] font-extrabold tabular-nums text-[#FBF3E8]">
                  {totalItems}
                </span>
              )}
            </div>
            <span>Bag</span>
          </Link>

          <Link
            href="/qr"
            aria-label="Boutique QR Code"
            className={`m-tap relative flex min-h-[56px] flex-col items-center justify-center gap-1 py-2 text-xs font-bold ${
              isQrActive ? "text-[#7B1E3A]" : "text-[#5F4347]"
            }`}
          >
            {isQrActive && (
              <span className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[#7B1E3A]" />
            )}
            <QrCode className="h-5 w-5" aria-hidden="true" />
            <span>QR Code</span>
          </Link>
        </nav>
      )}

      <CartDrawer />
    </div>
  );
}
