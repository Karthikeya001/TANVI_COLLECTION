import { prisma } from "./prisma";
import { ensureSeeded } from "./ensure-seeded";
import { BRAND_DEFAULTS, getDefaultWhatsappNumber } from "./defaults";
import type { StoreSettingsDTO } from "./types";

async function getOrCreateSettingsRow() {
  await ensureSeeded();
  return prisma.storeSettings.upsert({
    where: { id: BRAND_DEFAULTS.id },
    update: {},
    create: {
      id: BRAND_DEFAULTS.id,
      brandName: BRAND_DEFAULTS.brandName,
      tagline: BRAND_DEFAULTS.tagline,
      whatsappNumber: getDefaultWhatsappNumber(),
      boutiqueCity: BRAND_DEFAULTS.boutiqueCity,
      instagramUrl: BRAND_DEFAULTS.instagramUrl,
      shippingInfo: BRAND_DEFAULTS.shippingInfo,
      returnsInfo: BRAND_DEFAULTS.returnsInfo,
      paymentInfo: BRAND_DEFAULTS.paymentInfo,
    },
  });
}

/**
 * Public storefront settings.
 * Intentionally omits the boutique WhatsApp phone number so unauthenticated
 * HTML/JSON never exposes the owner's direct number before customer verification.
 */
export async function getPublicSettings(): Promise<StoreSettingsDTO> {
  const settings = await getOrCreateSettingsRow();
  return {
    id: settings.id,
    brandName: settings.brandName,
    tagline: settings.tagline,
    whatsappNumber: "",
    boutiqueCity: settings.boutiqueCity,
    instagramUrl: settings.instagramUrl,
    shippingInfo: settings.shippingInfo,
    returnsInfo: settings.returnsInfo,
    paymentInfo: settings.paymentInfo,
  };
}

export async function getAdminSettings(): Promise<StoreSettingsDTO> {
  const settings = await getOrCreateSettingsRow();
  return {
    id: settings.id,
    brandName: settings.brandName,
    tagline: settings.tagline,
    whatsappNumber: settings.whatsappNumber,
    boutiqueCity: settings.boutiqueCity,
    instagramUrl: settings.instagramUrl,
    shippingInfo: settings.shippingInfo,
    returnsInfo: settings.returnsInfo,
    paymentInfo: settings.paymentInfo,
  };
}

export async function getBoutiqueWhatsappNumber(): Promise<string> {
  const settings = await getOrCreateSettingsRow();
  return settings.whatsappNumber || getDefaultWhatsappNumber();
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}
