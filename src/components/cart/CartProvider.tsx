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
import type { CartItem, CustomerDTO, StoreSettingsDTO } from "@/lib/types";
import { BRAND_DEFAULTS } from "@/lib/defaults";

export interface ActiveSareeInquiryContext {
  id: string;
  title: string;
  sku: string;
  slug: string;
  fabric: string;
  lengthMeters: number;
  widthMeters: number;
  blouseMeters: number;
  inStock: boolean;
  stockQty: number;
}

export interface WhatsAppEnquiryPayload {
  type?: "items" | "availability" | "general";
  items?: CartItem[];
  selectedQuestions?: string[];
  customMessage?: string;
  source?: string;
}

export type PendingGateAction =
  | { kind: "add_to_bag"; item: Omit<CartItem, "quantity">; openDrawerAfter: boolean }
  | { kind: "whatsapp"; payload: WhatsAppEnquiryPayload };

export interface EnquirySuccessResult {
  referenceCode: string;
  whatsappUrl: string;
  message: string;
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
  customer: CustomerDTO | null;
  authReady: boolean;
  authProviders: { google: boolean; emailOtp: boolean };
  authErrorBanner: string;
  dismissAuthErrorBanner: () => void;
  gateModalOpen: boolean;
  pendingAction: PendingGateAction | null;
  lastEnquiryResult: EnquirySuccessResult | null;
  enquirySubmitting: boolean;
  enquiryError: string;
  openBuyerGate: (action?: PendingGateAction | null) => void;
  closeBuyerGate: () => void;
  setVerifiedCustomer: (cust: CustomerDTO | null) => void;
  logoutCustomer: () => Promise<void>;
  resumePendingAfterAuth: (cust: CustomerDTO) => Promise<void>;
  submitWhatsAppEnquiry: (
    payload: WhatsAppEnquiryPayload,
    overrideCustomer?: CustomerDTO
  ) => Promise<EnquirySuccessResult | null>;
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
  ) => Promise<EnquirySuccessResult | null>;
}

const DEFAULT_SETTINGS: StoreSettingsDTO = {
  id: BRAND_DEFAULTS.id,
  brandName: BRAND_DEFAULTS.brandName,
  tagline: BRAND_DEFAULTS.tagline,
  whatsappNumber: "",
  boutiqueCity: BRAND_DEFAULTS.boutiqueCity,
  instagramUrl: BRAND_DEFAULTS.instagramUrl,
  shippingInfo: BRAND_DEFAULTS.shippingInfo,
  returnsInfo: BRAND_DEFAULTS.returnsInfo,
  paymentInfo: BRAND_DEFAULTS.paymentInfo,
};

const STORAGE_KEY = "tanvi_collections_cart_v1";
const SAVED_KEY = "tanvi_collections_saved_v1";
const PENDING_ACTION_KEY = "tanvi_pending_gate_action_v1";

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
  const [activeSaree, setActiveSaree] = useState<ActiveSareeInquiryContext | null>(
    null
  );
  const [settings, setSettings] = useState<StoreSettingsDTO>(
    initialSettings || DEFAULT_SETTINGS
  );
  const [hydrated, setHydrated] = useState(false);

  // Customer auth & anti-spam gate state
  const [customer, setCustomer] = useState<CustomerDTO | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authProviders, setAuthProviders] = useState({
    google: false,
    emailOtp: false,
  });
  const [authErrorBanner, setAuthErrorBanner] = useState("");
  const [gateModalOpen, setGateModalOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingGateAction | null>(null);
  const [lastEnquiryResult, setLastEnquiryResult] =
    useState<EnquirySuccessResult | null>(null);
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");

  const itemsRef = useRef<CartItem[]>([]);
  const savedRef = useRef<string[]>([]);
  const customerRef = useRef<CustomerDTO | null>(null);
  const pendingRef = useRef<PendingGateAction | null>(null);
  const snackbarTimerRef = useRef<number | null>(null);
  itemsRef.current = items;
  savedRef.current = savedIds;
  customerRef.current = customer;
  pendingRef.current = pendingAction;

  const commitAddToBag = useCallback(
    (item: Omit<CartItem, "quantity">, openDrawerAfter: boolean): boolean => {
      if (
        item.inStock === false ||
        (item.stockQty !== undefined && item.stockQty <= 0)
      ) {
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
    []
  );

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

  const submitWhatsAppEnquiry = useCallback(
    async (
      payload: WhatsAppEnquiryPayload,
      overrideCustomer?: CustomerDTO
    ): Promise<EnquirySuccessResult | null> => {
      const activeCustomer = overrideCustomer || customerRef.current;

      if (!activeCustomer) {
        setPendingAction({ kind: "whatsapp", payload });
        setLastEnquiryResult(null);
        setEnquiryError("");
        setGateModalOpen(true);
        return null;
      }

      if (activeCustomer.isBlocked || !activeCustomer.profileComplete) {
        setPendingAction({ kind: "whatsapp", payload });
        setLastEnquiryResult(null);
        setEnquiryError("");
        setGateModalOpen(true);
        return null;
      }

      setEnquirySubmitting(true);
      setEnquiryError("");

      try {
        const targetItems =
          payload.items && payload.items.length > 0 ? payload.items : itemsRef.current;

        const res = await fetch("/api/enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: payload.type || "items",
            source: payload.source || "catalog",
            items:
              payload.type === "general"
                ? []
                : targetItems.map((i) => ({
                    sareeId: i.sareeId,
                    quantity: i.quantity,
                  })),
            selectedQuestions: payload.selectedQuestions || [],
            customerMessage: payload.customMessage || "",
            customerName: customerName.trim() || activeCustomer.name,
            customerPhone: activeCustomer.phone,
            customerLocation: customerLocation.trim() || activeCustomer.city,
            buyingTimeline: activeCustomer.buyingTimeline,
            budgetRange: activeCustomer.budgetRange,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          if (res.status === 401 || res.status === 403 || data?.code === "PROFILE_REQUIRED") {
            setPendingAction({ kind: "whatsapp", payload });
            setGateModalOpen(true);
          }
          setEnquiryError(data?.error || "Could not create verified enquiry.");
          return null;
        }

        const result: EnquirySuccessResult = {
          referenceCode: data.referenceCode,
          whatsappUrl: data.whatsappUrl,
          message: data.message,
        };
        setLastEnquiryResult(result);
        setPendingAction(null);
        setGateModalOpen(true);
        window.open(result.whatsappUrl, "_blank", "noopener,noreferrer");
        return result;
      } catch {
        setEnquiryError("Network issue while preparing WhatsApp enquiry.");
        return null;
      } finally {
        setEnquirySubmitting(false);
      }
    },
    [customerLocation, customerName]
  );

  const resumePendingAfterAuth = useCallback(
    async (cust: CustomerDTO) => {
      if (cust.isBlocked) return;
      const action = pendingRef.current;
      if (!action) {
        setGateModalOpen(false);
        return;
      }

      if (action.kind === "add_to_bag") {
        commitAddToBag(action.item, action.openDrawerAfter);
        setPendingAction(null);
        setGateModalOpen(false);
        return;
      }

      if (action.kind === "whatsapp") {
        if (!cust.profileComplete) {
          // Keep modal open on the 5-second buyer profile step
          return;
        }
        await submitWhatsAppEnquiry(action.payload, cust);
      }
    },
    [commitAddToBag, submitWhatsAppEnquiry]
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (typeof parsed.customerName === "string") setCustomerName(parsed.customerName);
        if (typeof parsed.customerLocation === "string")
          setCustomerLocation(parsed.customerLocation);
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

    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        if (data?.providers) {
          setAuthProviders({
            google: Boolean(data.providers.google),
            emailOtp: Boolean(data.providers.emailOtp),
          });
        }
        const loadedCust: CustomerDTO | null = data?.customer || null;
        setCustomer(loadedCust);
        if (loadedCust) {
          if (loadedCust.name) setCustomerName((prev) => prev || loadedCust.name);
          if (loadedCust.city) setCustomerLocation((prev) => prev || loadedCust.city);
        }
        setAuthReady(true);

        // Resume any pending click stored right before Google OAuth redirect
        try {
          const urlParams = new URLSearchParams(window.location.search);
          const authErr = urlParams.get("auth_error");
          const verified = urlParams.get("verified");

          if (authErr) {
            const msgMap: Record<string, string> = {
              blocked: "This account has been restricted from WhatsApp enquiries.",
              cancelled: "Google verification was cancelled.",
              google_not_configured:
                "Google Sign-In is not yet configured. Please use Email verification.",
              unverified_email: "Please use a verified Google email address.",
            };
            setAuthErrorBanner(msgMap[authErr] || "Verification could not be completed.");
            urlParams.delete("auth_error");
            const cleanUrl =
              window.location.pathname +
              (urlParams.toString() ? `?${urlParams.toString()}` : "");
            window.history.replaceState({}, "", cleanUrl);
          }

          if (verified === "1") {
            urlParams.delete("verified");
            const cleanUrl =
              window.location.pathname +
              (urlParams.toString() ? `?${urlParams.toString()}` : "");
            window.history.replaceState({}, "", cleanUrl);

            const rawPending = window.sessionStorage.getItem(PENDING_ACTION_KEY);
            if (rawPending) {
              window.sessionStorage.removeItem(PENDING_ACTION_KEY);
              const parsedPending = JSON.parse(rawPending) as PendingGateAction;
              if (loadedCust && !loadedCust.isBlocked) {
                if (parsedPending.kind === "add_to_bag") {
                  commitAddToBag(parsedPending.item, parsedPending.openDrawerAfter);
                } else if (parsedPending.kind === "whatsapp") {
                  setPendingAction(parsedPending);
                  pendingRef.current = parsedPending;
                  if (!loadedCust.profileComplete) {
                    setGateModalOpen(true);
                  } else {
                    await submitWhatsAppEnquiry(parsedPending.payload, loadedCust);
                  }
                }
              }
            }
          }
        } catch {
          // ignore
        }
      })
      .catch(() => {
        setAuthReady(true);
      });

    return () => {
      if (snackbarTimerRef.current) {
        window.clearTimeout(snackbarTimerRef.current);
      }
    };
  }, [commitAddToBag, submitWhatsAppEnquiry]);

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

  const dismissSnackbar = useCallback(() => {
    setSnackbar({ visible: false, title: "" });
  }, []);

  const openBuyerGate = useCallback((action: PendingGateAction | null = null) => {
    setPendingAction(action);
    setLastEnquiryResult(null);
    setEnquiryError("");
    setGateModalOpen(true);
  }, []);

  const closeBuyerGate = useCallback(() => {
    setGateModalOpen(false);
    setEnquiryError("");
  }, []);

  const setVerifiedCustomer = useCallback((cust: CustomerDTO | null) => {
    setCustomer(cust);
    customerRef.current = cust;
    if (cust) {
      if (cust.name) setCustomerName(cust.name);
      if (cust.city) setCustomerLocation(cust.city);
    }
  }, []);

  const logoutCustomer = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setCustomer(null);
    customerRef.current = null;
    setLastEnquiryResult(null);
    setPendingAction(null);
    setGateModalOpen(false);
  }, []);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, openDrawerAfter = false): boolean => {
      if (
        item.inStock === false ||
        (item.stockQty !== undefined && item.stockQty <= 0)
      ) {
        return false;
      }

      const activeCust = customerRef.current;
      if (!activeCust || activeCust.isBlocked) {
        openBuyerGate({ kind: "add_to_bag", item, openDrawerAfter });
        return false;
      }

      const added = commitAddToBag(item, openDrawerAfter);
      if (added && openDrawerAfter) {
        void validateCart();
      }
      return added;
    },
    [commitAddToBag, openBuyerGate, validateCart]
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
    async (
      overrideItems?: CartItem[],
      overrideQuestions: string[] = [],
      overrideNote = ""
    ): Promise<EnquirySuccessResult | null> => {
      const targetItems =
        overrideItems && overrideItems.length > 0 ? overrideItems : itemsRef.current;
      if (targetItems.length === 0) return null;

      return submitWhatsAppEnquiry({
        type: "items",
        items: targetItems,
        selectedQuestions: overrideQuestions,
        customMessage: overrideNote,
        source: overrideItems ? "detail" : "bag",
      });
    },
    [submitWhatsAppEnquiry]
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
      customer,
      authReady,
      authProviders,
      authErrorBanner,
      dismissAuthErrorBanner: () => setAuthErrorBanner(""),
      gateModalOpen,
      pendingAction,
      lastEnquiryResult,
      enquirySubmitting,
      enquiryError,
      openBuyerGate,
      closeBuyerGate,
      setVerifiedCustomer,
      logoutCustomer,
      resumePendingAfterAuth,
      submitWhatsAppEnquiry,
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
      customer,
      authReady,
      authProviders,
      authErrorBanner,
      gateModalOpen,
      pendingAction,
      lastEnquiryResult,
      enquirySubmitting,
      enquiryError,
      openBuyerGate,
      closeBuyerGate,
      setVerifiedCustomer,
      logoutCustomer,
      resumePendingAfterAuth,
      submitWhatsAppEnquiry,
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

export { PENDING_ACTION_KEY };
