"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Grid,
  Heart,
  MessageCircle,
  QrCode,
  ShoppingBag,
  X,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { BuyerGateModal } from "@/components/auth/BuyerGateModal";
import { useModalA11y } from "@/lib/use-modal-a11y";

function QrScanTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams.get("src") !== "qr") return;
    try {
      const key = `tanvi_qr_scanned_${pathname}`;
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // sessionStorage unavailable
    }
    fetch("/api/qr/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetPath: pathname }),
    }).catch(() => {});
  }, [pathname, searchParams]);

  return null;
}

export function StoreShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    totalItems,
    savedIds,
    openDrawer,
    settings,
    snackbar,
    dismissSnackbar,
    activeSaree,
    customer,
    authErrorBanner,
    dismissAuthErrorBanner,
    openBuyerGate,
    logoutCustomer,
    submitWhatsAppEnquiry,
  } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const policyModalRef = useRef<HTMLDivElement | null>(null);

  useModalA11y({
    isOpen: policyOpen,
    containerRef: policyModalRef,
    onClose: () => setPolicyOpen(false),
  });

  const isDetailPage = pathname.startsWith("/saree/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleHeaderWhatsApp = () => {
    if (activeSaree) {
      void submitWhatsAppEnquiry({
        type: activeSaree.inStock ? "items" : "availability",
        items: [
          {
            sareeId: activeSaree.id,
            slug: activeSaree.slug,
            sku: activeSaree.sku,
            title: activeSaree.title,
            imageUrl: "",
            fabric: activeSaree.fabric,
            lengthMeters: activeSaree.lengthMeters,
            widthMeters: activeSaree.widthMeters,
            blouseMeters: activeSaree.blouseMeters,
            quantity: 1,
            inStock: activeSaree.inStock,
            stockQty: activeSaree.stockQty,
          },
        ],
        source: "header",
      });
      return;
    }
    void submitWhatsAppEnquiry({ type: "general", source: "header" });
  };

  const isCatalogActive = pathname === "/" || pathname.startsWith("/collections");
  const isCartActive = pathname === "/cart";
  const isQrActive = pathname === "/qr";

  const handleShippingLink = () => {
    const target = document.getElementById("shipping-returns");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    setPolicyOpen(true);
  };

  return (
    <div
      className={`min-h-screen bg-[#FBF3E8] md:pb-10 ${
        isDetailPage
          ? "pb-[calc(76px+env(safe-area-inset-bottom,0px)+16px)]"
          : "pb-[calc(64px+env(safe-area-inset-bottom,0px)+16px)]"
      }`}
    >
      <Suspense fallback={null}>
        <QrScanTracker />
      </Suspense>

      {/* Compact Sticky Header */}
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
            <Image
              src="/images/tanvi-logo.webp"
              alt="Tanvi Collections"
              width={48}
              height={48}
              priority
              sizes="(max-width: 640px) 36px, 48px"
              className="h-9 w-9 shrink-0 rounded-full border border-[#A8864A]/50 object-cover shadow-sm sm:h-12 sm:w-12"
            />
            <div className="min-w-0">
              <span className="font-serif-tanvi block truncate text-lg font-bold leading-none text-[#7B1E3A] sm:text-2xl">
                {settings.brandName}
              </span>
              <span className="mt-0.5 hidden truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7D602B] sm:block">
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
              {totalItems > 0 && (
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#7B1E3A] px-1.5 text-xs font-extrabold tabular-nums text-[#FBF3E8]">
                  {totalItems}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleHeaderWhatsApp}
              aria-label={
                activeSaree
                  ? `Ask about ${activeSaree.title} on WhatsApp`
                  : "Chat on WhatsApp with Tanvi Collections"
              }
              className="m-tap inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-[#187A43] px-3 text-sm font-bold text-white hover:bg-[#136336] sm:min-h-[42px] sm:px-4"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* Boutique Maroon Footer */}
      <footer className="mt-12 border-t border-[#D1AE6E]/40 bg-[#3A121F] px-4 py-8 text-[#EAD7CC] sm:mt-16 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-7xl space-y-5">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <Image
                src="/images/tanvi-logo.webp"
                alt="Tanvi Collections"
                width={56}
                height={56}
                loading="lazy"
                sizes="56px"
                className="h-12 w-12 rounded-full border border-[#D1AE6E]/55 object-cover sm:h-14 sm:w-14"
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
                {totalItems > 0 ? `Saree Bag (${totalItems})` : "Saree Bag"}
              </Link>
              <Link
                href="/qr"
                className="flex min-h-[44px] items-center hover:text-[#D1AE6E] sm:min-h-0"
              >
                Boutique QR
              </Link>
              <button
                type="button"
                onClick={handleShippingLink}
                className="flex min-h-[44px] items-center text-left hover:text-[#D1AE6E] sm:min-h-0"
              >
                Shipping &amp; Returns
              </button>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center hover:text-[#D1AE6E] sm:min-h-0"
              >
                Instagram
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D1AE6E]/20 pt-4 text-xs text-[#DFC5B8]">
            <p>
              Privacy note: Your verified email, mobile number, and city are only used to answer your saree enquiries on WhatsApp.
            </p>
            {customer ? (
              <p className="font-semibold text-[#FBF3E8]">
                Verified as {customer.email}{" "}
                <button
                  type="button"
                  onClick={() => openBuyerGate(null)}
                  className="ml-2 underline underline-offset-2 text-[#D1AE6E]"
                >
                  Edit details
                </button>
                <button
                  type="button"
                  onClick={logoutCustomer}
                  className="ml-2 underline underline-offset-2 text-[#DFC5B8]"
                >
                  Sign out
                </button>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => openBuyerGate(null)}
                className="font-bold text-[#D1AE6E] underline underline-offset-2"
              >
                Buyer Sign In
              </button>
            )}
          </div>
        </div>
      </footer>

      {authErrorBanner && (
        <div
          role="alert"
          className="fixed inset-x-3 top-16 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#7B1E3A]/40 bg-[#F3E0D6] px-4 py-3 text-xs font-bold text-[#5A0F26] shadow-lg"
        >
          <span>{authErrorBanner}</span>
          <button
            type="button"
            onClick={dismissAuthErrorBanner}
            aria-label="Dismiss error"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-black/5"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Added to Bag Toast / Snackbar */}
      {snackbar.visible && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed inset-x-3 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-full border border-[#D1AE6E]/60 bg-[#3B1C22] px-4 py-2.5 text-sm text-[#FBF3E8] shadow-xl sm:bottom-6 ${
            isDetailPage
              ? "bottom-[calc(80px+env(safe-area-inset-bottom,0px))]"
              : "bottom-[calc(72px+env(safe-area-inset-bottom,0px))]"
          }`}
        >
          <span className="truncate font-semibold">
            Added to bag · <span className="text-[#D1AE6E]">{snackbar.title}</span>
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={openDrawer}
              className="m-tap rounded-full bg-[#D1AE6E] px-3 py-1.5 text-xs font-extrabold text-[#2B0D14]"
            >
              View Bag
            </button>
            <button
              type="button"
              onClick={dismissSnackbar}
              aria-label="Dismiss notification"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#EAD7CC] hover:bg-white/10"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Shipping, Returns & Payment Modal (when invoked from non-detail pages) */}
      {policyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#3B1C22]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setPolicyOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Shipping, Returns & Payment Information"
        >
          <div
            ref={policyModalRef}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-t-3xl border border-[#A8864A]/45 bg-[#FFFAF3] p-6 shadow-2xl focus:outline-none sm:rounded-3xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#A8864A]/25 pb-3">
              <h2 className="font-serif-tanvi text-2xl font-bold text-[#7B1E3A]">
                Shipping, Returns &amp; Payment
              </h2>
              <button
                type="button"
                onClick={() => setPolicyOpen(false)}
                aria-label="Close shipping information"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#A8864A]/40 bg-[#FBF3E8] text-[#3B1C22]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-[#3B1C22]">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#7D602B]">
                  Shipping
                </p>
                <p className="mt-1 leading-relaxed text-[#4D2A30]">
                  {settings.shippingInfo}
                </p>
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#7D602B]">
                  Returns &amp; Exchange
                </p>
                <p className="mt-1 leading-relaxed text-[#4D2A30]">
                  {settings.returnsInfo}
                </p>
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#7D602B]">
                  Payment
                </p>
                <p className="mt-1 leading-relaxed text-[#4D2A30]">
                  {settings.paymentInfo}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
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
            <span className="relative">
              <Heart className="h-5 w-5" aria-hidden="true" />
              {savedIds.length > 0 && (
                <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#7B1E3A] px-1 text-[10px] font-extrabold tabular-nums text-[#FBF3E8]">
                  {savedIds.length}
                </span>
              )}
            </span>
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
            <span className="relative">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {totalItems > 0 && (
                <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#7B1E3A] px-1 text-[10px] font-extrabold tabular-nums text-[#FBF3E8]">
                  {totalItems}
                </span>
              )}
            </span>
            <span>Bag</span>
          </Link>

          <Link
            href="/qr"
            aria-label="Boutique QR"
            className={`m-tap relative flex min-h-[56px] flex-col items-center justify-center gap-1 py-2 text-xs font-bold ${
              isQrActive ? "text-[#7B1E3A]" : "text-[#5F4347]"
            }`}
          >
            {isQrActive && (
              <span className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[#7B1E3A]" />
            )}
            <QrCode className="h-5 w-5" aria-hidden="true" />
            <span>QR</span>
          </Link>
        </nav>
      )}

      <CartDrawer />
      <BuyerGateModal />
    </div>
  );
}
