export type MediaSlot =
  | "FRONT"
  | "BACK"
  | "PALLU"
  | "PLEATS"
  | "STAND"
  | "CLOSEUP"
  | "VIDEO"
  | "SPIN_GIF";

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
  price: number;
  originalPrice: number | null;
  fabric: string;
  zariWork: string;
  colorTone: string;
  weightGrams: number;
  careInstructions: string;
  lengthMeters: string;
  widthMeters: string;
  blouseMeters: string;
  blouseNote: string;
  description: string;
  inStock: boolean;
  isFeatured: boolean;
  viewsCount: number;
  whatsappClicks: number;
  media: SareeMediaDTO[];
  createdAt?: string;
}

export interface StoreSettingsDTO {
  id: string;
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  currencySymbol: string;
  boutiqueCity: string;
  instagramUrl: string;
}

export interface CartItem {
  sareeId: string;
  slug: string;
  sku: string;
  title: string;
  price: number;
  originalPrice: number | null;
  imageUrl: string;
  fabric: string;
  lengthMeters: string;
  widthMeters: string;
  blouseMeters: string;
  quantity: number;
}
