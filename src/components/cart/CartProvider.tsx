"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CartItem, StoreSettingsDTO } from "@/lib/types";
import { BRAND_DEFAULTS } from "@/lib/defaults";
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export interface ActiveSareeInquiryContext {
  title: string;
  sku: string;
  slug: string;
  inStock: boolean;
}

interface CartContextValue {
  items: CartItem[];
  savedIds: string[];
  customerName: string;
  customerLocation: string;
  isDrawerOpen: boolean;
  hydrated: boolean;
  cartNotices: string[];
  snackbar: { visible: boolean; title: string };
  activeSaree: ActiveSareeInquiryContext | null;
  settings: StoreSettingsDTO;
  totalItems: number;
  addItem: (item: Omit<CartItem, "quantity">, openDrawerAfter?: boolean) => boolean;
  removeItem: (sareeId: string) => void;
  updateQuantity: (sareeId: string, delta: number) => void;
  clearCart: () => void;
  dismissCartNotices: () => void;
  dismissSnackbar: () => void;
  validateCart: () => Promise<void>;
  toggleSaved: (sareeId: string) => void;
  setCustomerName: (val: string) => void;
  setCustomerLocation: (val: string) => void;
  setActiveSaree: (saree: ActiveSareeInquiryContext | null) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  sendWhatsAppOrder: (
    overrideItems?: CartItem[],
    overrideQuestions?: string[],
    overrideNote?: string
  ) => string | null;
}

const DEFAULT_SETTINGS: StoreSettingsDTO = {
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

const STORAGE_KEY = "tanvi_collections_cart_v1";
const SAVED_KEY = "tanvi_collections_saved_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings?: StoreSettingsDTO;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerLocation, setCustomerLocation] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [cartNotices, setCartNotices] = useState<string[]>([]);
  const [snackbar, setSnackbar] = useState<{ visible: boolean; title: string }>({
    visible: false,
    title: "",
  });
  const [activeSaree, setActiveSaree] = useState<ActiveSareeInquiryContext | null>(null);
  const [settings, setSettings] = useState<StoreSettingsDTO>(
    initialSettings || DEFAULT_SETTINGS
  );
  const [hydrated, setHydrated] = useState(false);

  const itemsRef = useRef<CartItem[]>([]);
  const savedRef = useRef<string[]>([]);
  const snackbarTimerRef = useRef<number | null>(null);
  itemsRef.current = items;
  savedRef.current = savedIds;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (typeof parsed.customerName === "string") setCustomerName(parsed.customerName);
        if (typeof parsed.customerLocation === "string") setCustomerLocation(parsed.customerLocation);
      }
      const rawSaved = localStorage.getItem(SAVED_KEY);
      if (rawSaved) {
        const parsedSaved = JSON.parse(rawSaved);
        if (Array.isArray(parsedSaved)) setSavedIds(parsedSaved);
      }
    } catch {
      // Ignore storage parse error
    }
    setHydrated(true);

    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.settings) setSettings(data.settings);
      })
      .catch(() => {});

    return () => {
      if (snackbarTimerRef.current) {
        window.clearTimeout(snackbarTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          items,
          customerName,
          customerLocation,
        })
      );
    } catch {
      // Ignore quota error
    }
  }, [hydrated, items, customerName, customerLocation]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore
    }
  }, [hydrated, savedIds]);

  const validateCart = useCallback(async () => {
    const currentItems = itemsRef.current;
    const currentSaved = savedRef.current;
    if (currentItems.length === 0 && currentSaved.length === 0) return;

    try {
      const res = await fetch("/api/cart/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ids: currentItems.map((i) => i.sareeId),
          savedIds: currentSaved,
        }),
      });
      if (!res.ok) return;
      const data = await res.json();
      const canonicalList: Array<{
        sareeId: string;
        slug: string;
        sku: string;
        title: string;
        fabric: string;
        lengthMeters: number;
        widthMeters: number;
        blouseMeters: number;
        inStock: boolean;
        stockQty: number;
        imageUrl: string;
      }> = Array.isArray(data.sarees) ? data.sarees : [];

      const byId = new Map(canonicalList.map((s) => [s.sareeId, s]));
      const notices: string[] = [];

      if (Array.isArray(data.removedCartIds) && data.removedCartIds.length > 0) {
        notices.push("Removed saree(s) no longer available in the catalog.");
      }

      let updatedAnyDetails = false;
      let hasSoldOut = false;

      setItems((prev) =>
        prev
          .filter((item) => byId.has(item.sareeId))
          .map((item) => {
            const db = byId.get(item.sareeId)!;
            const maxQty = db.inStock ? Math.max(1, db.stockQty) : item.quantity;
            const clampedQty = db.inStock
              ? Math.min(item.quantity, maxQty)
              : item.quantity;

            if (
              db.title !== item.title ||
              db.imageUrl !== item.imageUrl ||
              clampedQty !== item.quantity
            ) {
              updatedAnyDetails = true;
            }
            if (!db.inStock) {
              hasSoldOut = true;
            }

            return {
              ...item,
              slug: db.slug,
              sku: db.sku,
              title: db.title,
              imageUrl: db.imageUrl,
              fabric: db.fabric,
              lengthMeters: db.lengthMeters,
              widthMeters: db.widthMeters,
              blouseMeters: db.blouseMeters,
              inStock: db.inStock,
              stockQty: db.stockQty,
              quantity: clampedQty,
            };
          })
      );

      if (Array.isArray(data.validSavedIds)) {
        setSavedIds((prev) => {
          const validSet = new Set<string>(data.validSavedIds);
          const next = prev.filter((id) => validSet.has(id));
          return next.length === prev.length ? prev : next;
        });
      }

      if (updatedAnyDetails) notices.push("Saree bag details updated from catalog.");
      if (hasSoldOut) notices.push("One or more sarees in your bag are now Sold Out.");
      if (notices.length > 0) {
        setCartNotices(notices);
      }
    } catch {
      // Ignore network error
    }
  }, []);

  const dismissSnackbar = useCallback(() => {
    setSnackbar({ visible: false, title: "" });
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, openDrawerAfter = false): boolean => {
      if (item.inStock === false || (item.stockQty !== undefined && item.stockQty <= 0)) {
        return false;
      }
      const cap = Math.max(1, item.stockQty ?? 1);
      setItems((prev) => {
        const existing = prev.find((i) => i.sareeId === item.sareeId);
        if (existing) {
          return prev.map((i) =>
            i.sareeId === item.sareeId
              ? { ...i, quantity: Math.min(i.quantity + 1, cap) }
              : i
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });

      if (openDrawerAfter) {
        setIsDrawerOpen(true);
        void validateCart();
      } else {
        setSnackbar({ visible: true, title: item.title });
        if (snackbarTimerRef.current) {
          window.clearTimeout(snackbarTimerRef.current);
        }
        snackbarTimerRef.current = window.setTimeout(() => {
          setSnackbar({ visible: false, title: "" });
        }, 3800);
      }
      return true;
    },
    [validateCart]
  );

  const removeItem = useCallback((sareeId: string) => {
    setItems((prev) => prev.filter((i) => i.sareeId !== sareeId));
  }, []);

  const updateQuantity = useCallback((sareeId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.sareeId !== sareeId) return i;
          const cap = Math.max(1, i.stockQty ?? 99);
          return { ...i, quantity: Math.min(i.quantity + delta, cap) };
        })
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCartNotices([]);
  }, []);

  const dismissCartNotices = useCallback(() => {
    setCartNotices([]);
  }, []);

  const toggleSaved = useCallback((sareeId: string) => {
    setSavedIds((prev) =>
      prev.includes(sareeId) ? prev.filter((id) => id !== sareeId) : [...prev, sareeId]
    );
  }, []);

  const openDrawer = useCallback(() => {
    setSnackbar({ visible: false, title: "" });
    setIsDrawerOpen(true);
    void validateCart();
  }, [validateCart]);

  const sendWhatsAppOrder = useCallback(
    (
      overrideItems?: CartItem[],
      overrideQuestions: string[] = [],
      overrideNote = ""
    ): string | null => {
      const targetItems =
        overrideItems && overrideItems.length > 0 ? overrideItems : items;
      if (targetItems.length === 0) return null;

      const originUrl = typeof window !== "undefined" ? window.location.origin : "";
      const message = buildWhatsAppOrderMessage({
        items: targetItems,
        selectedQuestions: overrideQuestions,
        customMessage: overrideNote,
        customerName,
        customerLocation,
        originUrl,
      });

      fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          items: targetItems.map((i) => ({
            sareeId: i.sareeId,
            quantity: i.quantity,
          })),
          customerMessage: [overrideQuestions.join(" | "), overrideNote]
            .filter(Boolean)
            .join(" — "),
          customerName,
          customerLocation,
        }),
      }).catch(() => {});

      const url = buildWhatsAppUrl(settings.whatsappNumber, message);
      window.open(url, "_blank", "noopener,noreferrer");
      return url;
    },
    [items, customerName, customerLocation, settings.whatsappNumber]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      savedIds,
      customerName,
      customerLocation,
      isDrawerOpen,
      hydrated,
      cartNotices,
      snackbar,
      activeSaree,
      settings,
      totalItems,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      dismissCartNotices,
      dismissSnackbar,
      validateCart,
      toggleSaved,
      setCustomerName,
      setCustomerLocation,
      setActiveSaree,
      openDrawer,
      closeDrawer: () => setIsDrawerOpen(false),
      sendWhatsAppOrder,
    }),
    [
      items,
      savedIds,
      customerName,
      customerLocation,
      isDrawerOpen,
      hydrated,
      cartNotices,
      snackbar,
      activeSaree,
      settings,
      totalItems,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      dismissCartNotices,
      dismissSnackbar,
      validateCart,
      toggleSaved,
      openDrawer,
      sendWhatsAppOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
