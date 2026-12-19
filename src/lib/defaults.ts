export const BRAND_DEFAULTS = {
  id: "default",
  brandName: "Tanvi Collections",
  tagline: "Wear your vibe.",
  whatsappNumber: "916281827326",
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

export function getSiteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  return "https://tanvi-collection.vercel.app";
}
