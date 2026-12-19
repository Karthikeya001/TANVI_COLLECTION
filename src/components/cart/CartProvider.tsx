"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem, StoreSettingsDTO } from "@/lib/types";
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

interface CartContextValue {
  items: CartItem[];
  savedIds: string[];
  selectedQuestions: string[];
  customMessage: string;
  customerName: string;
  customerLocation: string;
  isDrawerOpen: boolean;
  settings: StoreSettingsDTO;
  totalItems: number;
  totalAmount: number;
  addItem: (item: Omit<CartItem, "quantity">, openDrawerAfter?: boolean) => void;
  removeItem: (sareeId: string) => void;
  updateQuantity: (sareeId: string, delta: number) => void;
  clearCart: () => void;
  toggleSaved: (sareeId: string) => void;
  toggleQuestion: (questionText: string) => void;
  setCustomMessage: (val: string) => void;
  setCustomerName: (val: string) => void;
  setCustomerLocation: (val: string) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  sendWhatsAppOrder: (overrideItems?: CartItem[], overrideQuestions?: string[], overrideNote?: string) => void;
}

const DEFAULT_SETTINGS: StoreSettingsDTO = {
  id: "default",
  brandName: "Tanvi Collections",
  tagline: "Wear your vibe.",
  whatsappNumber: "916281827326",
  currencySymbol: "₹",
  boutiqueCity: "Nagaram, Secunderabad",
  instagramUrl: "https://www.instagram.com/tanvi.__collections/",
};

const STORAGE_KEY = "tanvi_collections_cart_v1";
const SAVED_KEY = "tanvi_collections_saved_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [customMessage, setCustomMessage] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerLocation, setCustomerLocation] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [settings, setSettings] = useState<StoreSettingsDTO>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (Array.isArray(parsed.selectedQuestions)) setSelectedQuestions(parsed.selectedQuestions);
        if (typeof parsed.customMessage === "string") setCustomMessage(parsed.customMessage);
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
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          items,
          selectedQuestions,
          customMessage,
          customerName,
          customerLocation,
        })
      );
    } catch {
      // Ignore quota error
    }
  }, [hydrated, items, selectedQuestions, customMessage, customerName, customerLocation]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore
    }
  }, [hydrated, savedIds]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, openDrawerAfter = true) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.sareeId === item.sareeId);
        if (existing) {
          return prev.map((i) =>
            i.sareeId === item.sareeId ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });
      if (openDrawerAfter) {
        setIsDrawerOpen(true);
      }
    },
    []
  );

  const removeItem = useCallback((sareeId: string) => {
    setItems((prev) => prev.filter((i) => i.sareeId !== sareeId));
  }, []);

  const updateQuantity = useCallback((sareeId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.sareeId === sareeId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleSaved = useCallback((sareeId: string) => {
    setSavedIds((prev) =>
      prev.includes(sareeId) ? prev.filter((id) => id !== sareeId) : [...prev, sareeId]
    );
  }, []);

  const toggleQuestion = useCallback((questionText: string) => {
    setSelectedQuestions((prev) =>
      prev.includes(questionText)
        ? prev.filter((q) => q !== questionText)
        : [...prev, questionText]
    );
  }, []);

  const sendWhatsAppOrder = useCallback(
    (
      overrideItems?: CartItem[],
      overrideQuestions?: string[],
      overrideNote?: string
    ) => {
      const targetItems = overrideItems && overrideItems.length > 0 ? overrideItems : items;
      if (targetItems.length === 0) return;

      const qs = overrideQuestions ?? selectedQuestions;
      const note = overrideNote ?? customMessage;
      const originUrl = typeof window !== "undefined" ? window.location.origin : "";
      const message = buildWhatsAppOrderMessage({
        items: targetItems,
        selectedQuestions: qs,
        customMessage: note,
        customerName,
        customerLocation,
        originUrl,
        currencySymbol: settings.currencySymbol,
      });

      const total = targetItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

      // Log enquiry asynchronously so WhatsApp opens immediately
      fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          items: targetItems.map((i) => ({
            sareeId: i.sareeId,
            sku: i.sku,
            title: i.title,
            price: i.price,
            quantity: i.quantity,
          })),
          totalAmount: total,
          customerMessage: [qs.join(" | "), note].filter(Boolean).join(" — "),
          customerName,
          customerLocation,
        }),
      }).catch(() => {});

      const url = buildWhatsAppUrl(settings.whatsappNumber, message);
      window.open(url, "_blank", "noopener,noreferrer");
    },
    [
      items,
      selectedQuestions,
      customMessage,
      customerName,
      customerLocation,
      settings.currencySymbol,
      settings.whatsappNumber,
    ]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );
  const totalAmount = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      savedIds,
      selectedQuestions,
      customMessage,
      customerName,
      customerLocation,
      isDrawerOpen,
      settings,
      totalItems,
      totalAmount,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      toggleSaved,
      toggleQuestion,
      setCustomMessage,
      setCustomerName,
      setCustomerLocation,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      sendWhatsAppOrder,
    }),
    [
      items,
      savedIds,
      selectedQuestions,
      customMessage,
      customerName,
      customerLocation,
      isDrawerOpen,
      settings,
      totalItems,
      totalAmount,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      toggleSaved,
      toggleQuestion,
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
