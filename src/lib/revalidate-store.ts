import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateStorefront(slug?: string) {
  try {
    revalidateTag("catalog");
    revalidatePath("/");
    revalidatePath("/collections");
    revalidatePath("/sitemap.xml");
    revalidatePath("/qr");
    if (slug) {
      revalidatePath(`/saree/${slug}`);
    }
  } catch {
    // Safe fallback outside request contexts
  }
}
