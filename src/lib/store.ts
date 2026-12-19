import { prisma } from "./prisma";
import { ensureSeeded } from "./ensure-seeded";
import { BRAND_DEFAULTS } from "./defaults";
import type { StoreSettingsDTO } from "./types";

export async function getPublicSettings(): Promise<StoreSettingsDTO> {
  await ensureSeeded();
  const settings = await prisma.storeSettings.upsert({
    where: { id: BRAND_DEFAULTS.id },
    update: {},
    create: {
      id: BRAND_DEFAULTS.id,
      brandName: BRAND_DEFAULTS.brandName,
      tagline: BRAND_DEFAULTS.tagline,
      whatsappNumber: BRAND_DEFAULTS.whatsappNumber,
      boutiqueCity: BRAND_DEFAULTS.boutiqueCity,
      instagramUrl: BRAND_DEFAULTS.instagramUrl,
      shippingInfo: BRAND_DEFAULTS.shippingInfo,
      returnsInfo: BRAND_DEFAULTS.returnsInfo,
      paymentInfo: BRAND_DEFAULTS.paymentInfo,
    },
  });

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

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}
