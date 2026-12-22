"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
import {
  BarChart3,
  CheckCircle2,
  ExternalLink,
  FolderPlus,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  QrCode,
  Settings,
  ShieldBan,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import type {
  CollectionDTO,
  CustomerAdminRow,
  SareeDTO,
  StoreSettingsDTO,
} from "@/lib/types";
import { BRAND_DEFAULTS } from "@/lib/defaults";
import { BrandedQrCard } from "@/components/store/BrandedQrCard";

type AdminTab = "dashboard" | "editor" | "qr" | "enquiries" | "customers" | "settings";

interface EnquiryItem {
  id: string;
  referenceCode?: string | null;
  customerId?: string | null;
  customerEmail?: string;
  customerPhone?: string;
  itemsJson: string;
  customerMessage: string;
  customerName: string;
  customerLocation: string;
  buyingTimeline?: string;
  budgetRange?: string;
  source?: string;
  createdAt: string;
}

interface MediaSlotValue {
  slot: string;
  mediaType: "IMAGE" | "VIDEO";
  url: string;
  label: string;
}

const UPLOAD_SLOTS: {
  slot: string;
  label: string;
  mediaType: "IMAGE" | "VIDEO";
  accept: string;
  hint: string;
}[] = [
  { slot: "FRONT", label: "Front Drape", mediaType: "IMAGE", accept: "image/*", hint: "Main portrait card" },
  { slot: "BACK", label: "Back & Blouse", mediaType: "IMAGE", accept: "image/*", hint: "Rear drape & dori" },
  { slot: "PALLU", label: "Open Pallu", mediaType: "IMAGE", accept: "image/*", hint: "Spread pallu & tassels" },
  { slot: "PLEATS", label: "Waist Pleats", mediaType: "IMAGE", accept: "image/*", hint: "Lower border fall" },
  { slot: "STAND", label: "Wooden Stand", mediaType: "IMAGE", accept: "image/*", hint: "Clean saree drape" },
  { slot: "VIDEO", label: "Drape Video", mediaType: "VIDEO", accept: "video/mp4,video/webm,video/quicktime", hint: "Optional .mp4 reel" },
];

export function AdminPortalClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [sarees, setSarees] = useState<SareeDTO[]>([]);
  const [collections, setCollections] = useState<CollectionDTO[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [customers, setCustomers] = useState<CustomerAdminRow[]>([]);
  const [enquirySearch, setEnquirySearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [stats, setStats] = useState({
    totalSarees: 0,
    inStockCount: 0,
    totalViews: 0,
    totalWaClicks: 0,
    totalEnquiries: 0,
    totalQrScans: 0,
  });
  const [settings, setSettings] = useState<StoreSettingsDTO>({
    id: BRAND_DEFAULTS.id,
    brandName: BRAND_DEFAULTS.brandName,
    tagline: BRAND_DEFAULTS.tagline,
    whatsappNumber: "",
    boutiqueCity: BRAND_DEFAULTS.boutiqueCity,
    instagramUrl: BRAND_DEFAULTS.instagramUrl,
    shippingInfo: BRAND_DEFAULTS.shippingInfo,
    returnsInfo: BRAND_DEFAULTS.returnsInfo,
    paymentInfo: BRAND_DEFAULTS.paymentInfo,
  });

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [sku, setSku] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [fabric, setFabric] = useState("Pure Soft Silk");
  const [zariWork, setZariWork] = useState("Handwoven Gold Zari Border");
  const [colorTone, setColorTone] = useState("");
  const [weightGrams, setWeightGrams] = useState("620");
  const [careInstructions, setCareInstructions] = useState("Dry Clean Only");
  const [lengthMeters, setLengthMeters] = useState("5.5");
  const [widthMeters, setWidthMeters] = useState("1.1");
  const [blouseMeters, setBlouseMeters] = useState("0.85");
  const [blouseNote, setBlouseNote] = useState("Unstitched matching silk blouse piece included");
  const [description, setDescription] = useState("");
  const [inStock, setInStock] = useState(true);
  const [stockQty, setStockQty] = useState("1");
  const [isFeatured, setIsFeatured] = useState(true);
  const [mediaSlots, setMediaSlots] = useState<Record<string, MediaSlotValue>>({});
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [savingSaree, setSavingSaree] = useState(false);
  const [toast, setToast] = useState("");

  // Quick add collection
  const [newColName, setNewColName] = useState("");

  // QR target selector
  const [qrTargetPath, setQrTargetPath] = useState("/collections");
  const [qrTargetLabel, setQrTargetLabel] = useState("Full Boutique Catalog");

  // Settings form
  const [newPassword, setNewPassword] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadAll = useCallback(async () => {
    const [sareesRes, colsRes, enqRes, custRes, setRes] = await Promise.all([
      fetch("/api/sarees"),
      fetch("/api/collections"),
      fetch("/api/enquiries"),
      fetch("/api/admin/customers"),
      fetch("/api/settings"),
    ]);

    if (sareesRes.ok) {
      const d = await sareesRes.json();
      setSarees(d.sarees || []);
    }
    if (colsRes.ok) {
      const d = await colsRes.json();
      const cols: CollectionDTO[] = d.collections || [];
      setCollections(cols);
      setCollectionId((prev) => prev || cols[0]?.id || "");
    }
    if (enqRes.ok) {
      const d = await enqRes.json();
      setEnquiries(d.enquiries || []);
      if (d.stats) setStats(d.stats);
    }
    if (custRes.ok) {
      const d = await custRes.json();
      setCustomers(d.customers || []);
    }
    if (setRes.ok) {
      const d = await setRes.json();
      if (d.settings) setSettings(d.settings);
    }
  }, []);

  const handleToggleCustomerBlock = async (custId: string, block: boolean) => {
    const res = await fetch(`/api/admin/customers/${custId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isBlocked: block,
        blockedReason: block ? "Blocked from WhatsApp enquiries by boutique admin" : "",
      }),
    });
    if (res.ok) {
      const d = await res.json();
      if (d.customer) {
        setCustomers((prev) =>
          prev.map((c) => (c.id === custId ? d.customer : c))
        );
      }
      showToast(block ? "Customer blocked" : "Customer unblocked");
    }
  };

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        setAuthChecked(true);
        if (d.authenticated) loadAll();
      })
      .catch(() => setAuthChecked(true));
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: passwordInput }),
    });
    if (res.ok) {
      setAuthenticated(true);
      setPasswordInput("");
      loadAll();
    } else {
      const err = await res.json().catch(() => ({}));
      setAuthError(
        typeof err.error === "string"
          ? err.error
          : "Invalid credentials. Please try again."
      );
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const resetEditor = () => {
    setEditingId(null);
    setTitle("");
    setSku("");
    setCollectionId(collections[0]?.id || "");
    setFabric("Pure Soft Silk");
    setZariWork("Antique Gold Zari Border");
    setColorTone("");
    setWeightGrams("620");
    setCareInstructions("Dry Clean Only");
    setLengthMeters("5.5");
    setWidthMeters("1.1");
    setBlouseMeters("0.85");
    setBlouseNote("Unstitched matching silk blouse piece included");
    setDescription("");
    setInStock(true);
    setStockQty("1");
    setIsFeatured(true);
    setMediaSlots({});
  };

  const openEditSaree = (s: SareeDTO) => {
    setEditingId(s.id);
    setTitle(s.title);
    setSku(s.sku);
    setCollectionId(s.collectionId);
    setFabric(s.fabric);
    setZariWork(s.zariWork);
    setColorTone(s.colorTone);
    setWeightGrams(String(s.weightGrams));
    setCareInstructions(s.careInstructions);
    setLengthMeters(String(s.lengthMeters));
    setWidthMeters(String(s.widthMeters));
    setBlouseMeters(String(s.blouseMeters));
    setBlouseNote(s.blouseNote);
    setDescription(s.description);
    setInStock(s.inStock);
    setStockQty(String(s.stockQty ?? 1));
    setIsFeatured(s.isFeatured);
    const map: Record<string, MediaSlotValue> = {};
    s.media.forEach((m) => {
      map[m.slot] = {
        slot: m.slot,
        mediaType: m.mediaType === "VIDEO" ? "VIDEO" : "IMAGE",
        url: m.url,
        label: m.label || m.slot,
      };
    });
    setMediaSlots(map);
    setTab("editor");
  };

  const handleFileUpload = async (slot: string, label: string, file: File) => {
    setUploadingSlot(slot);
    try {
      const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(file.name);
      const blobStatus = await fetch("/api/upload/blob")
        .then((r) => (r.ok ? r.json() : { blobEnabled: false }))
        .catch(() => ({ blobEnabled: false }));

      if (blobStatus?.blobEnabled) {
        const cleanName = (file.name || "media").replace(/[^a-zA-Z0-9._-]/g, "_");
        const blob = await upload(`sarees/${Date.now()}-${cleanName}`, file, {
          access: "public",
          handleUploadUrl: "/api/upload/blob",
        });
        setMediaSlots((prev) => ({
          ...prev,
          [slot]: {
            slot,
            mediaType: isVideo ? "VIDEO" : "IMAGE",
            url: blob.url,
            label,
          },
        }));
        showToast(`Uploaded ${label}`);
        return;
      }

      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Upload failed");
        return;
      }
      setMediaSlots((prev) => ({
        ...prev,
        [slot]: {
          slot,
          mediaType: data.mediaType,
          url: data.url,
          label,
        },
      }));
      showToast(`Uploaded ${label}`);
    } catch {
      showToast("Upload failed");
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSaveSaree = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !collectionId) {
      showToast("Please enter a Saree Title and select a Collection.");
      return;
    }

    const parsedLen = Number(lengthMeters);
    const parsedWid = Number(widthMeters);
    const parsedBlouse = Number(blouseMeters);
    const parsedQty = Number(stockQty);

    if (
      !Number.isFinite(parsedLen) ||
      parsedLen <= 0 ||
      !Number.isFinite(parsedWid) ||
      parsedWid <= 0 ||
      !Number.isFinite(parsedBlouse) ||
      parsedBlouse <= 0
    ) {
      showToast("Measurements (Length, Width, Blouse) must be valid positive numbers.");
      return;
    }

    if (!Number.isInteger(parsedQty) || parsedQty < 0) {
      showToast("Stock quantity must be a whole number (0 or higher).");
      return;
    }

    setSavingSaree(true);
    try {
      const mediaArray = UPLOAD_SLOTS.map((s, idx) => {
        const entry = mediaSlots[s.slot];
        if (!entry || !entry.url) return null;
        return {
          slot: s.slot,
          mediaType: entry.mediaType,
          url: entry.url,
          label: s.label,
          sortOrder: idx + 1,
        };
      }).filter(Boolean);

      const payload = {
        title,
        sku,
        collectionId,
        fabric,
        zariWork,
        colorTone,
        weightGrams: Number(weightGrams) || 620,
        careInstructions,
        lengthMeters: parsedLen,
        widthMeters: parsedWid,
        blouseMeters: parsedBlouse,
        blouseNote,
        description,
        inStock: parsedQty > 0 ? inStock : false,
        stockQty: parsedQty,
        isFeatured,
        media: mediaArray,
      };

      const res = await fetch(
        editingId ? `/api/sarees/${editingId}` : "/api/sarees",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        showToast(err.error || "Could not save saree");
        return;
      }

      await loadAll();
      showToast(editingId ? "Saree updated on QR catalog!" : "New saree published to QR catalog!");
      resetEditor();
      setTab("dashboard");
    } finally {
      setSavingSaree(false);
    }
  };

  const handleToggleStock = async (s: SareeDTO) => {
    const res = await fetch(`/api/sarees/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inStock: !s.inStock }),
    });
    if (res.ok) {
      await loadAll();
      showToast(`Marked ${s.sku} as ${!s.inStock ? "In Stock" : "Sold Out"}`);
    }
  };

  const handleDeleteSaree = async (s: SareeDTO) => {
    if (!window.confirm(`Delete "${s.title}" from your catalog?`)) return;
    const res = await fetch(`/api/sarees/${s.id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAll();
      showToast("Saree removed");
    }
  };

  const handleCreateCollection = async () => {
    if (!newColName.trim()) return;
    const res = await fetch("/api/collections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newColName.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setNewColName("");
      await loadAll();
      if (data.collection?.id) setCollectionId(data.collection.id);
      showToast(`Created collection "${data.collection.name}"`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brandName: settings.brandName,
        tagline: settings.tagline,
        whatsappNumber: settings.whatsappNumber,
        boutiqueCity: settings.boutiqueCity,
        instagramUrl: settings.instagramUrl,
        shippingInfo: settings.shippingInfo,
        returnsInfo: settings.returnsInfo,
        paymentInfo: settings.paymentInfo,
        ...(newPassword.trim().length >= 6
          ? { newAdminPassword: newPassword.trim() }
          : {}),
      }),
    });
    if (res.ok) {
      setNewPassword("");
      await loadAll();
      showToast("Store settings updated!");
    } else {
      const err = await res.json().catch(() => ({}));
      showToast(err.error || "Failed to update settings");
    }
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF3E8] text-lg font-bold text-[#7B1E3A]">
        Checking Admin Access...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF3E8] px-4">
        <form
          onSubmit={handleLogin}
          className="tanvi-niche w-full max-w-md rounded-3xl p-7 text-center sm:p-9"
        >
          <Image
            src="/images/tanvi-logo.webp"
            alt="Tanvi Collections"
            width={80}
            height={80}
            className="mx-auto h-20 w-20 rounded-full border-2 border-[#A8864A] object-cover shadow"
          />
          <h1 className="font-serif-tanvi mt-4 text-4xl font-bold text-[#7B1E3A]">
            Owner Admin Portal
          </h1>
          <p className="mt-1 text-sm text-[#7A5C5F]">
            Enter your Admin Password to manage sarees, availability &amp; QR codes
          </p>

          <div className="mt-6 text-left">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
              <Lock className="h-3.5 w-3.5 text-[#A8864A]" />
              <span>Admin Password</span>
            </label>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Enter admin password"
              autoFocus
              className="min-h-[52px] w-full rounded-xl border border-[#A8864A]/55 bg-[#FFFAF3] px-4 text-center text-lg font-bold tracking-wide text-[#3B1C22] focus:border-[#7B1E3A] focus:outline-none"
            />
          </div>

          {authError && (
            <p className="mt-3 text-sm font-bold text-[#7B1E3A]">{authError}</p>
          )}

          <button
            type="submit"
            className="mt-6 min-h-[52px] w-full rounded-full bg-[#7B1E3A] text-base font-extrabold text-[#FBF3E8] shadow-md transition hover:bg-[#5A0F26]"
          >
            Unlock Admin Portal →
          </button>

          <Link
            href="/collections"
            className="mt-4 inline-block text-sm font-bold text-[#7A5C5F] hover:text-[#7B1E3A]"
          >
            ← Return to Public Saree Catalog
          </Link>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF3E8]">
      {toast && (
        <div className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-full bg-[#3B1C22] px-5 py-3 text-sm font-bold text-[#FBF3E8] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D1AE6E]" />
          <span>{toast}</span>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="border-b border-[#A8864A]/35 bg-[#3A121F] p-5 text-[#FBF3E8] lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between lg:block">
            <div className="flex items-center gap-3">
              <Image
                src="/images/tanvi-logo.webp"
                alt="Tanvi"
                width={44}
                height={44}
                className="h-11 w-11 rounded-full border border-[#D1AE6E] object-cover"
              />
              <div>
                <p className="font-serif-tanvi text-xl font-bold leading-none">
                  {settings.brandName}
                </p>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-widest text-[#D1AE6E]">
                  Admin Studio
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-[#D1AE6E]/40 px-3 py-1.5 text-xs font-bold text-[#EAD7CC] lg:hidden"
            >
              Logout
            </button>
          </div>

          <nav className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1.5">
            {[
              { id: "dashboard", label: "Dashboard & Sarees", icon: LayoutDashboard },
              { id: "editor", label: editingId ? "Edit Saree" : "Add New Saree", icon: Plus },
              { id: "qr", label: "QR Poster Studio", icon: QrCode },
              { id: "enquiries", label: `WhatsApp Orders (${enquiries.length})`, icon: MessageSquare },
              { id: "customers", label: `Verified Buyers (${customers.length})`, icon: Users },
              { id: "settings", label: "Store Settings", icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === "editor" && tab !== "editor") resetEditor();
                    setTab(item.id as AdminTab);
                  }}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-3 text-left text-sm font-bold transition ${
                    active
                      ? "bg-[#D1AE6E] text-[#2B0D14]"
                      : "text-[#EAD7CC] hover:bg-[#5A0F26]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-8 hidden space-y-2 border-t border-[#D1AE6E]/25 pt-5 lg:block">
            <Link
              href="/collections"
              target="_blank"
              className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#D1AE6E] hover:bg-[#5A0F26]"
            >
              <ExternalLink className="h-4 w-4" />
              <span>View Live Catalog</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-[#EAD7CC] hover:bg-[#5A0F26]"
            >
              <LogOut className="h-4 w-4" />
              <span>Lock Admin</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 p-4 sm:p-8">
          {tab === "dashboard" && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif-tanvi text-4xl font-bold text-[#7B1E3A]">
                    Collection Overview
                  </h1>
                  <p className="text-sm font-medium text-[#7A5C5F]">
                    Upload new sarees, toggle stock, or update measurements in real time.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    resetEditor();
                    setTab("editor");
                  }}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#7B1E3A] px-6 text-sm font-extrabold text-[#FBF3E8] shadow-md transition hover:bg-[#5A0F26]"
                >
                  <Plus className="h-5 w-5" />
                  <span>Add New Saree</span>
                </button>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                {[
                  { label: "Total Sarees", value: stats.totalSarees, sub: `${stats.inStockCount} Ready in Stock` },
                  { label: "Catalog Views", value: stats.totalViews, sub: "Shopper inspections" },
                  { label: "WhatsApp Clicks", value: stats.totalWaClicks, sub: "Direct enquiries" },
                  { label: "Cart Enquiries", value: stats.totalEnquiries, sub: "Saved enquiry history" },
                  { label: "QR Poster Scans", value: stats.totalQrScans, sub: "Counter & status scans" },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-4 shadow-sm"
                  >
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#A8864A]">
                      {k.label}
                    </p>
                    <p className="font-serif-tanvi mt-1 text-4xl font-bold text-[#7B1E3A]">
                      {k.value}
                    </p>
                    <p className="text-xs font-medium text-[#7A5C5F]">{k.sub}</p>
                  </div>
                ))}
              </div>

              {/* Sarees Table / Cards */}
              <div className="space-y-3">
                <h2 className="font-serif-tanvi text-2xl font-bold text-[#3B1C22]">
                  Your Live Sarees ({sarees.length})
                </h2>

                <div className="grid grid-cols-1 gap-4">
                  {sarees.map((s) => {
                    const thumb =
                      s.media.find((m) => m.slot === "FRONT")?.url ||
                      s.media[0]?.url ||
                      "/images/tanvi-logo.webp";
                    return (
                      <div
                        key={s.id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-4 shadow-sm sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-4">
                          <Image
                            src={thumb}
                            alt={s.title}
                            width={72}
                            height={96}
                            unoptimized
                            className="h-24 w-18 shrink-0 rounded-xl border border-[#A8864A]/35 object-cover"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#A8864A]">
                              <span>{s.sku}</span>
                              <span>•</span>
                              <span>{s.collection?.name}</span>
                              <span>•</span>
                              <span className="text-[#7A5C5F]">{s.media.length} media slots</span>
                            </div>
                            <h3 className="font-serif-tanvi mt-1 text-2xl font-semibold text-[#3B1C22]">
                              {s.title}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm font-bold text-[#7B1E3A]">
                              <span>Ask price on WhatsApp · Qty: {s.stockQty ?? 1}</span>
                              <span className="text-xs font-medium text-[#7A5C5F]">
                                <BarChart3 className="mr-1 inline h-3.5 w-3.5" />
                                {s.viewsCount} views • {s.whatsappClicks} clicks •{" "}
                                {s.viewsCount > 0
                                  ? `${((s.whatsappClicks / s.viewsCount) * 100).toFixed(1)}%`
                                  : "0.0%"}{" "}
                                CTR
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleStock(s)}
                            className={`rounded-full px-4 py-2 text-xs font-extrabold ${
                              s.inStock
                                ? "bg-[#EAF6EE] text-[#187A43]"
                                : "bg-[#F3E0D6] text-[#7B1E3A]"
                            }`}
                          >
                            {s.inStock ? "In Stock" : "Sold Out"}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setQrTargetPath(`/saree/${s.slug}`);
                              setQrTargetLabel(s.sku);
                              setTab("qr");
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-[#A8864A]/50 bg-[#FBF3E8] px-3.5 py-2 text-xs font-bold text-[#3B1C22] hover:bg-[#F3E0D6]"
                          >
                            <QrCode className="h-3.5 w-3.5" />
                            <span>Tag QR</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditSaree(s)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#7B1E3A] bg-[#FBF3E8] px-3.5 py-2 text-xs font-bold text-[#7B1E3A] hover:bg-[#F3E0D6]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteSaree(s)}
                            aria-label={`Delete ${s.title}`}
                            className="rounded-full p-2 text-[#7A5C5F] hover:bg-[#F3E0D6] hover:text-[#7B1E3A]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "editor" && (
            <form onSubmit={handleSaveSaree} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-serif-tanvi text-4xl font-bold text-[#7B1E3A]">
                    {editingId ? "Edit Saree" : "Add New Saree to QR Catalog"}
                  </h1>
                  <p className="text-sm text-[#7A5C5F]">
                    Upload your Flow photos/videos into each realism slot + enter measurements.
                  </p>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      resetEditor();
                      setTab("dashboard");
                    }}
                    className="rounded-full border border-[#A8864A]/50 px-4 py-2 text-sm font-bold text-[#3B1C22]"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {/* 8-Slot Realism Uploader */}
              <div className="rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] p-5">
                <h2 className="font-serif-tanvi text-2xl font-bold text-[#3B1C22]">
                  Studio Media Slots (Photos &amp; Video)
                </h2>
                <p className="mt-1 text-sm text-[#7A5C5F]">
                  Upload photos (JPG, PNG, WEBP) or an optional drape video (MP4, WEBM).
                </p>

                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {UPLOAD_SLOTS.map((slotDef) => {
                    const current = mediaSlots[slotDef.slot];
                    const isUploading = uploadingSlot === slotDef.slot;
                    return (
                      <div
                        key={slotDef.slot}
                        className="flex flex-col justify-between rounded-2xl border border-dashed border-[#A8864A]/60 bg-[#FBF3E8] p-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-extrabold text-[#7B1E3A]">
                              {slotDef.label}
                            </span>
                            {current && (
                              <button
                                type="button"
                                onClick={() =>
                                  setMediaSlots((prev) => {
                                    const copy = { ...prev };
                                    delete copy[slotDef.slot];
                                    return copy;
                                  })
                                }
                                className="rounded-full p-0.5 text-[#7A5C5F] hover:text-[#7B1E3A]"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] text-[#7A5C5F]">{slotDef.hint}</p>
                        </div>

                        <div className="my-2.5 aspect-[3/4] overflow-hidden rounded-xl border border-[#A8864A]/30 bg-[#F4E4D8]">
                          {current ? (
                            current.mediaType === "VIDEO" ? (
                              <video
                                src={current.url}
                                controls
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="relative h-full w-full">
                                <Image
                                  src={current.url}
                                  alt={slotDef.label}
                                  fill
                                  unoptimized
                                  sizes="180px"
                                  className="object-cover object-top"
                                />
                              </div>
                            )
                          ) : (
                            <div className="flex h-full flex-col items-center justify-center p-2 text-center text-xs text-[#7A5C5F]">
                              <Upload className="mb-1 h-5 w-5 text-[#A8864A]" />
                              <span>Empty Slot</span>
                            </div>
                          )}
                        </div>

                        <label className="flex min-h-[38px] cursor-pointer items-center justify-center rounded-full bg-[#7B1E3A] px-3 text-xs font-bold text-[#FBF3E8] transition hover:bg-[#5A0F26]">
                          <input
                            type="file"
                            accept={slotDef.accept}
                            className="sr-only"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleFileUpload(slotDef.slot, slotDef.label, f);
                            }}
                          />
                          {isUploading
                            ? "Uploading..."
                            : current
                            ? "Replace File"
                            : "Upload File"}
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Product Details & Measurements */}
              <div className="grid grid-cols-1 gap-5 rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] p-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    Saree Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Emerald Green Kanjivaram Silk with Plum Zari Border"
                    className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    Collection Category *
                  </label>
                  <select
                    value={collectionId}
                    onChange={(e) => setCollectionId(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                  >
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    Or Quick-Create New Collection
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newColName}
                      onChange={(e) => setNewColName(e.target.value)}
                      placeholder="e.g., Hand-Painted Cotton Linen"
                      className="min-h-[46px] flex-1 rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-sm font-semibold"
                    />
                    <button
                      type="button"
                      onClick={handleCreateCollection}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#A8864A] px-4 text-xs font-bold text-white"
                    >
                      <FolderPlus className="h-4 w-4" />
                      Add
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    required
                    value={stockQty}
                    onChange={(e) => setStockQty(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-bold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Auto-generated if blank (e.g., TC-GRN-06)"
                    className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    Fabric
                  </label>
                  <input
                    type="text"
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    Zari / Embroidery / Craft
                  </label>
                  <input
                    type="text"
                    value={zariWork}
                    onChange={(e) => setZariWork(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    Color Tone
                  </label>
                  <input
                    type="text"
                    value={colorTone}
                    onChange={(e) => setColorTone(e.target.value)}
                    placeholder="e.g., Emerald Green & Wine Plum"
                    className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                  />
                </div>

                {/* 3-Column Measurements */}
                <div className="grid grid-cols-3 gap-3 md:col-span-2">
                  <div>
                    <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                      Length (m)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      max="30"
                      value={lengthMeters}
                      onChange={(e) => setLengthMeters(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3 text-base font-bold"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                      Width (m)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      max="30"
                      value={widthMeters}
                      onChange={(e) => setWidthMeters(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3 text-base font-bold"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                      Blouse (m)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      max="30"
                      value={blouseMeters}
                      onChange={(e) => setBlouseMeters(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3 text-base font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    Blouse Details
                  </label>
                  <input
                    type="text"
                    value={blouseNote}
                    onChange={(e) => setBlouseNote(e.target.value)}
                    className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                      Weight (grams)
                    </label>
                    <input
                      type="number"
                      value={weightGrams}
                      onChange={(e) => setWeightGrams(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                      Care Instructions
                    </label>
                    <input
                      type="text"
                      value={careInstructions}
                      onChange={(e) => setCareInstructions(e.target.value)}
                      className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                    About This Saree (Description)
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the border motif, pallu weave, drape comfort & ideal occasions..."
                    className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] p-3.5 text-base"
                  />
                </div>

                <div className="flex flex-wrap gap-6 md:col-span-2">
                  <label className="flex items-center gap-2 text-sm font-bold text-[#3B1C22]">
                    <input
                      type="checkbox"
                      checked={inStock}
                      onChange={(e) => setInStock(e.target.checked)}
                      className="h-5 w-5 accent-[#7B1E3A]"
                    />
                    In Stock (Ready to ship)
                  </label>
                  <label className="flex items-center gap-2 text-sm font-bold text-[#3B1C22]">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="h-5 w-5 accent-[#7B1E3A]"
                    />
                    Featured at top of Catalog
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSaree}
                className="min-h-[56px] w-full rounded-full bg-[#7B1E3A] text-lg font-extrabold text-[#FBF3E8] shadow-lg transition hover:bg-[#5A0F26] disabled:opacity-60"
              >
                {savingSaree
                  ? "Publishing..."
                  : editingId
                  ? "Update Saree in QR Catalog →"
                  : "Save & Publish to QR Catalog →"}
              </button>
            </form>
          )}

          {tab === "qr" && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif-tanvi text-4xl font-bold text-[#7B1E3A]">
                  Branded QR Poster Studio
                </h1>
                <p className="text-sm text-[#7A5C5F]">
                  Generate scannable QR codes for your full catalog or individual saree hang-tags.
                </p>
              </div>

              <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-4">
                <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                  Choose What This QR Code Opens
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQrTargetPath("/collections");
                      setQrTargetLabel("Full Boutique Catalog");
                    }}
                    className={`rounded-full px-4 py-2 text-xs font-bold ${
                      qrTargetPath === "/collections"
                        ? "bg-[#7B1E3A] text-[#FBF3E8]"
                        : "border border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22]"
                    }`}
                  >
                    All Collections Catalog
                  </button>
                  {sarees.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setQrTargetPath(`/saree/${s.slug}`);
                        setQrTargetLabel(`${s.sku} • Ask on WhatsApp`);
                      }}
                      className={`rounded-full px-4 py-2 text-xs font-bold ${
                        qrTargetPath === `/saree/${s.slug}`
                          ? "bg-[#7B1E3A] text-[#FBF3E8]"
                          : "border border-[#A8864A]/45 bg-[#FBF3E8] text-[#3B1C22]"
                      }`}
                    >
                      {s.sku}: {s.title.slice(0, 26)}...
                    </button>
                  ))}
                </div>
              </div>

              <BrandedQrCard
                key={qrTargetPath}
                defaultPath={qrTargetPath}
                label={qrTargetLabel}
                whatsappNumber={settings.whatsappNumber}
              />
            </div>
          )}

          {tab === "enquiries" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-serif-tanvi text-4xl font-bold text-[#7B1E3A]">
                    Verified WhatsApp Enquiries
                  </h1>
                  <p className="text-sm text-[#7A5C5F]">
                    Verify every incoming WhatsApp message using its <strong className="text-[#3B1C22]">#TC-XXXXX</strong> reference code.
                  </p>
                </div>
                <input
                  type="search"
                  value={enquirySearch}
                  onChange={(e) => setEnquirySearch(e.target.value)}
                  placeholder="Search #TC code, phone, email..."
                  className="min-h-[44px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FFFAF3] px-3.5 text-sm sm:w-72"
                />
              </div>

              {enquiries.length === 0 ? (
                <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-10 text-center text-[#7A5C5F]">
                  No WhatsApp enquiries logged yet. Once verified shoppers tap “Order / Ask on WhatsApp”, they appear here!
                </div>
              ) : (
                <div className="space-y-3">
                  {enquiries
                    .filter((enq) => {
                      const q = enquirySearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        (enq.referenceCode || "").toLowerCase().includes(q) ||
                        (enq.customerPhone || "").toLowerCase().includes(q) ||
                        (enq.customerEmail || "").toLowerCase().includes(q) ||
                        enq.customerName.toLowerCase().includes(q) ||
                        enq.customerLocation.toLowerCase().includes(q)
                      );
                    })
                    .map((enq) => {
                      let parsedItems: Array<{ title: string; sku: string; quantity: number }> = [];
                      try {
                        parsedItems = JSON.parse(enq.itemsJson);
                      } catch {
                        parsedItems = [];
                      }
                      const linkedCust = enq.customerId
                        ? customers.find((c) => c.id === enq.customerId)
                        : undefined;
                      return (
                        <div
                          key={enq.id}
                          className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-4 shadow-sm"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              {enq.referenceCode && (
                                <span className="rounded-full bg-[#187A43] px-3 py-1 text-xs font-extrabold tracking-wide text-white">
                                  #{enq.referenceCode}
                                </span>
                              )}
                              <span className="font-serif-tanvi text-2xl font-bold text-[#7B1E3A]">
                                {parsedItems.length > 0
                                  ? "Saree Enquiry"
                                  : "General Catalog Enquiry"}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-[#7A5C5F]">
                              {new Date(enq.createdAt).toLocaleString()}
                            </span>
                          </div>
                          {parsedItems.length > 0 && (
                            <div className="mt-2 space-y-1 text-sm font-semibold text-[#3B1C22]">
                              {parsedItems.map((it, i) => (
                                <p key={i}>
                                  • {it.title} ({it.sku}) × {it.quantity}
                                </p>
                              ))}
                            </div>
                          )}
                          {enq.customerMessage && (
                            <p className="mt-2 rounded-xl bg-[#FBF3E8] p-3 text-sm text-[#4D2A30]">
                              <strong>Questions/Wishes:</strong> {enq.customerMessage}
                            </p>
                          )}
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#A8864A]/20 pt-2.5 text-xs">
                            <div className="flex flex-wrap gap-x-3 gap-y-1 font-bold text-[#5F4347]">
                              {enq.customerName && <span className="text-[#3B1C22]">{enq.customerName}</span>}
                              {enq.customerPhone && <span>+{enq.customerPhone}</span>}
                              {enq.customerLocation && <span>• {enq.customerLocation}</span>}
                              {enq.customerEmail && <span>• {enq.customerEmail}</span>}
                              {enq.buyingTimeline && (
                                <span className="text-[#7D602B]">• {enq.buyingTimeline}</span>
                              )}
                              {enq.budgetRange && (
                                <span className="text-[#7B1E3A]">• {enq.budgetRange}</span>
                              )}
                            </div>
                            {linkedCust && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleCustomerBlock(
                                    linkedCust.id,
                                    !linkedCust.isBlocked
                                  )
                                }
                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                                  linkedCust.isBlocked
                                    ? "bg-[#EAF6EE] text-[#187A43]"
                                    : "bg-[#F3E0D6] text-[#7B1E3A]"
                                }`}
                              >
                                {linkedCust.isBlocked ? "Unblock Buyer" : "Block Buyer"}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {tab === "customers" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-serif-tanvi text-4xl font-bold text-[#7B1E3A]">
                    Verified Buyers &amp; Blocklist
                  </h1>
                  <p className="text-sm text-[#7A5C5F]">
                    Every shopper who verifies via Google or Email OTP appears here. Block troublesome numbers/emails in 1 click.
                  </p>
                </div>
                <input
                  type="search"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search name, email, mobile, city..."
                  className="min-h-[44px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FFFAF3] px-3.5 text-sm sm:w-72"
                />
              </div>

              {customers.length === 0 ? (
                <div className="rounded-2xl border border-[#A8864A]/40 bg-[#FFFAF3] p-10 text-center text-[#7A5C5F]">
                  No verified buyers signed in yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {customers
                    .filter((c) => {
                      const q = customerSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        c.email.toLowerCase().includes(q) ||
                        c.name.toLowerCase().includes(q) ||
                        c.phone.toLowerCase().includes(q) ||
                        c.city.toLowerCase().includes(q)
                      );
                    })
                    .map((c) => (
                      <div
                        key={c.id}
                        className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 shadow-sm ${
                          c.isBlocked
                            ? "border-[#7B1E3A]/45 bg-[#F3E0D6]/70"
                            : "border-[#A8864A]/40 bg-[#FFFAF3]"
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-serif-tanvi text-2xl font-bold text-[#3B1C22]">
                              {c.name || "Unnamed Buyer"}
                            </p>
                            <span className="rounded-full bg-[#F3E0D6] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-[#7B1E3A]">
                              {c.googleSub ? "Google" : "Email OTP"}
                            </span>
                            {c.isBlocked && (
                              <span className="rounded-full bg-[#7B1E3A] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-white">
                                Blocked
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-[#5F4347]">
                            {c.email}
                            {c.phone ? ` · +${c.phone}` : " · No mobile saved yet"}
                            {c.city ? ` · ${c.city}` : ""}
                          </p>
                          <p className="text-xs font-bold text-[#7D602B]">
                            {c._count.enquiries} enquiries sent · Last active{" "}
                            {new Date(c.lastLoginAt).toLocaleString()}
                            {c.buyingTimeline ? ` · ${c.buyingTimeline}` : ""}
                            {c.budgetRange ? ` · ${c.budgetRange}` : ""}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleCustomerBlock(c.id, !c.isBlocked)}
                          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition ${
                            c.isBlocked
                              ? "bg-[#187A43] text-white hover:bg-[#136336]"
                              : "border border-[#7B1E3A] bg-[#FFFAF3] text-[#7B1E3A] hover:bg-[#7B1E3A] hover:text-white"
                          }`}
                        >
                          {c.isBlocked ? (
                            <>
                              <ShieldCheck className="h-4 w-4" />
                              Unblock Buyer
                            </>
                          ) : (
                            <>
                              <ShieldBan className="h-4 w-4" />
                              Block Buyer
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {tab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-2xl space-y-5 rounded-2xl border border-[#A8864A]/45 bg-[#FFFAF3] p-6"
            >
              <div>
                <h1 className="font-serif-tanvi text-4xl font-bold text-[#7B1E3A]">
                  Boutique &amp; WhatsApp Settings
                </h1>
                <p className="text-sm text-[#7A5C5F]">
                  Update the owner WhatsApp number, boutique details, or Admin Password anytime.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                  Owner WhatsApp Number (with country code, e.g. 916281827326)
                </label>
                <input
                  type="text"
                  value={settings.whatsappNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappNumber: e.target.value })
                  }
                  className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-bold"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={settings.brandName}
                  onChange={(e) =>
                    setSettings({ ...settings, brandName: e.target.value })
                  }
                  className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                  Tagline
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) =>
                    setSettings({ ...settings, tagline: e.target.value })
                  }
                  className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                  Boutique City / Area
                </label>
                <input
                  type="text"
                  value={settings.boutiqueCity}
                  onChange={(e) =>
                    setSettings({ ...settings, boutiqueCity: e.target.value })
                  }
                  className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                  Shipping Details (Shown on Saree Pages)
                </label>
                <textarea
                  rows={2}
                  value={settings.shippingInfo}
                  onChange={(e) =>
                    setSettings({ ...settings, shippingInfo: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] p-3 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                  Returns &amp; Exchange Policy
                </label>
                <textarea
                  rows={2}
                  value={settings.returnsInfo}
                  onChange={(e) =>
                    setSettings({ ...settings, returnsInfo: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] p-3 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                  Payment Modes Info
                </label>
                <textarea
                  rows={2}
                  value={settings.paymentInfo}
                  onChange={(e) =>
                    setSettings({ ...settings, paymentInfo: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] p-3 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold uppercase tracking-wider text-[#7A5C5F]">
                  Change Admin Password (Leave blank to keep current)
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="min-h-[46px] w-full rounded-xl border border-[#A8864A]/45 bg-[#FBF3E8] px-3.5 text-base font-semibold"
                />
              </div>

              <button
                type="submit"
                className="min-h-[50px] rounded-full bg-[#7B1E3A] px-8 text-base font-extrabold text-[#FBF3E8] shadow transition hover:bg-[#5A0F26]"
              >
                Save Store Settings
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
