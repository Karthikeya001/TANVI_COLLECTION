export const BRAND_DEFAULTS = {
  id: "default",
  brandName: "Tanvi Collections",
  tagline: "Wear your vibe.",
  boutiqueCity: "Nagaram, Secunderabad",
  instagramUrl: "https://www.instagram.com/tanvi.__collections/",
  shippingInfo:
    "Dispatched within 24-48 hours across India via insured courier. Local boutique pickup available in Nagaram, Secunderabad.",
  returnsInfo:
    "Unboxing video recommended. Exchange accepted within 48 hours for manufacturing defects; custom fall/pico sarees are final sale.",
  paymentInfo:
    "UPI, Bank Transfer, and verified boutique payment links shared directly on WhatsApp.",
} as const;

export const ALLOWED_STOREFRONT_SLOTS = [
  "FRONT",
  "BACK",
  "PALLU",
  "PLEATS",
  "STAND",
  "VIDEO",
] as const;

export function getDefaultWhatsappNumber(): string {
  // Server-side fallback only; never baked into unauthenticated storefront props
  return process.env.BOUTIQUE_WHATSAPP_NUMBER?.replace(/[^\d]/g, "") || "916281827326";
}

export function getSiteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  return "https://tanvi-collection.vercel.app";
}
