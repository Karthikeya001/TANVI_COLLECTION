import { prisma } from "./prisma";
import { ensureSeeded } from "./ensure-seeded";

export async function getPublicSettings() {
  await ensureSeeded();
  const settings = await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      brandName: "Tanvi Collections",
      tagline: "Wear your vibe.",
      whatsappNumber: "916281827326",
      adminPin: "630189",
      currencySymbol: "₹",
      boutiqueCity: "Nagaram, Secunderabad",
      instagramUrl: "https://www.instagram.com/tanvi.__collections/",
    },
  });

  return {
    id: settings.id,
    brandName: settings.brandName,
    tagline: settings.tagline,
    whatsappNumber: settings.whatsappNumber,
    currencySymbol: settings.currencySymbol,
    boutiqueCity: settings.boutiqueCity,
    instagramUrl: settings.instagramUrl,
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
