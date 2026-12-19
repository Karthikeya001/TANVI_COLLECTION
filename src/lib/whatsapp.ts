import type { CartItem } from "./types";

export interface QuestionGroup {
  category: string;
  items: {
    label: string;
    question: string;
  }[];
}

/**
 * Curated real customer questions ("Ask More Questions") so shoppers who aren't sure
 * what to verify before buying a saree can tap to include them in 1-click WhatsApp.
 */
export const CUSTOMER_QUESTION_GROUPS: QuestionGroup[] = [
  {
    category: "Blouse & Tailoring",
    items: [
      {
        label: "Blouse piece included?",
        question: "Please confirm if the unstitched running/contrast blouse piece is included.",
      },
      {
        label: "Add Fall & Pico",
        question: "Can you get Fall & Pico finishing done before dispatch?",
      },
      {
        label: "Blouse stitching option",
        question: "Do you offer custom blouse stitching or ready-to-wear blouse pairing?",
      },
    ],
  },
  {
    category: "Color, Fabric & Comfort",
    items: [
      {
        label: "Natural daylight video",
        question: "Can you share a quick natural daylight video/photo of this saree on WhatsApp?",
      },
      {
        label: "Weight & all-day comfort",
        question: "Is this saree lightweight and comfortable for wearing 5-6 hours?",
      },
      {
        label: "Soft zari / border feel",
        question: "Is the zari border soft on the skin (non-itchy)?",
      },
    ],
  },
  {
    category: "Availability, Delivery & Colors",
    items: [
      {
        label: "Ready to ship today?",
        question: "Please share pricing, ready stock status, and delivery time for this saree.",
      },
      {
        label: "Other color options",
        question: "Do you have this exact border/weave in other colors?",
      },
      {
        label: "Gift box / bulk order",
        question: "Need festive gift-box packing (or checking availability for multiple pieces).",
      },
    ],
  },
];

export function buildWhatsAppOrderMessage(params: {
  items: CartItem[];
  selectedQuestions: string[];
  customMessage: string;
  customerName?: string;
  customerLocation?: string;
  originUrl?: string;
}): string {
  const {
    items,
    selectedQuestions,
    customMessage,
    customerName = "",
    customerLocation = "",
    originUrl = "",
  } = params;

  const lines: string[] = [
    "*NAMASTE TANVI COLLECTIONS — SAREE PRICE & ORDER ENQUIRY*",
    "",
  ];

  items.forEach((item, idx) => {
    const itemUrl = originUrl ? `${originUrl.replace(/\/$/, "")}/saree/${item.slug}` : "";
    lines.push(
      `${idx + 1}. *${item.title}* (SKU: ${item.sku})`,
      `   Qty: ${item.quantity}`,
      `   Measurements: ${item.lengthMeters}m Saree • ${item.widthMeters}m Width • ${item.blouseMeters}m Blouse`,
      `   Fabric: ${item.fabric}`
    );
    if (itemUrl) {
      lines.push(`   View Saree: ${itemUrl}`);
    }
    lines.push("");
  });

  lines.push("Please share current price & availability for the saree(s) above.");

  const combinedNotes = [...selectedQuestions];
  if (customMessage.trim()) {
    combinedNotes.push(customMessage.trim());
  }

  if (combinedNotes.length > 0) {
    lines.push("", "*My Questions & Wishes:*");
    combinedNotes.forEach((q) => lines.push(`• ${q}`));
  }

  if (customerName.trim() || customerLocation.trim()) {
    lines.push("");
    if (customerName.trim()) lines.push(`*Name:* ${customerName.trim()}`);
    if (customerLocation.trim()) lines.push(`*Delivery City / Pincode:* ${customerLocation.trim()}`);
  }

  lines.push("", "_Sent via Tanvi Collections Live Catalog_");
  return lines.join("\n");
}

export function buildSareeAvailabilityMessage(params: {
  title: string;
  sku: string;
  slug: string;
  originUrl?: string;
  soldOut?: boolean;
}): string {
  const itemUrl = params.originUrl
    ? `${params.originUrl.replace(/\/$/, "")}/saree/${params.slug}`
    : "";
  const lines = [
    params.soldOut
      ? "*NAMASTE TANVI COLLECTIONS — RESTOCK / AVAILABILITY ENQUIRY*"
      : "*NAMASTE TANVI COLLECTIONS — SAREE PRICE & DETAILS ENQUIRY*",
    "",
    `Saree: *${params.title}*`,
    `SKU: ${params.sku}`,
    params.soldOut
      ? "I noticed this piece is marked Sold Out. Please let me know if it can be restocked or if you have similar colours/weaves."
      : "Could you please share the current price and availability details for this saree?",
  ];
  if (itemUrl) {
    lines.push(`Link: ${itemUrl}`);
  }
  return lines.join("\n");
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanPhone = phoneDigits.replace(/[^\d]/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
