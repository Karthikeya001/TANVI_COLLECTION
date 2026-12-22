export type MediaSlot =
  | "FRONT"
  | "BACK"
  | "PALLU"
  | "PLEATS"
  | "STAND"
  | "VIDEO";

export interface SareeMediaDTO {
  id: string;
  sareeId: string;
  slot: MediaSlot | string;
  mediaType: "IMAGE" | "VIDEO" | string;
  url: string;
  label: string;
  sortOrder: number;
}

export interface CollectionDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  _count?: { sarees: number };
}

export interface SareeDTO {
  id: string;
  slug: string;
  sku: string;
  title: string;
  collectionId: string;
  collection?: CollectionDTO;
  fabric: string;
  zariWork: string;
  colorTone: string;
  weightGrams: number;
  careInstructions: string;
  lengthMeters: number;
  widthMeters: number;
  blouseMeters: number;
  blouseNote: string;
  description: string;
  inStock: boolean;
  stockQty: number;
  isFeatured: boolean;
  viewsCount: number;
  whatsappClicks: number;
  angleCount?: number;
  media: SareeMediaDTO[];
  createdAt?: string;
}

export interface StoreSettingsDTO {
  id: string;
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  boutiqueCity: string;
  instagramUrl: string;
  shippingInfo: string;
  returnsInfo: string;
  paymentInfo: string;
}

export interface CartItem {
  sareeId: string;
  slug: string;
  sku: string;
  title: string;
  imageUrl: string;
  fabric: string;
  lengthMeters: number;
  widthMeters: number;
  blouseMeters: number;
  quantity: number;
  inStock?: boolean;
  stockQty?: number;
}

export interface CustomerDTO {
  id: string;
  email: string;
  name: string;
  phone: string;
  city: string;
  buyingTimeline: string;
  budgetRange: string;
  isBlocked: boolean;
  profileComplete: boolean;
  authProvider: "google" | "email";
}

export interface CustomerAdminRow {
  id: string;
  email: string;
  name: string;
  phone: string;
  city: string;
  buyingTimeline: string;
  budgetRange: string;
  isBlocked: boolean;
  blockedReason: string;
  googleSub: string | null;
  lastLoginAt: string;
  createdAt: string;
  _count: {
    enquiries: number;
  };
}
