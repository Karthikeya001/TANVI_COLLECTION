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
        question: "Is this saree lightweight and comfortable for wearing 5–6 hours?",
      },
      {
        label: "Soft zari / border feel",
        question: "Is the zari border soft on the skin (non-itchy)?",
      },
    ],
  },
  {
    category: "Delivery, Price & Colors",
    items: [
      {
        label: "Ready to ship today?",
        question: "Is this piece ready in stock for immediate dispatch, and what is the delivery time?",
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

export function formatINR(amount: number, symbol = "₹"): string {
  return `${symbol}${amount.toLocaleString("en-IN")}`;
}

export function buildWhatsAppOrderMessage(params: {
  items: CartItem[];
  selectedQuestions: string[];
  customMessage: string;
  customerName?: string;
  customerLocation?: string;
  originUrl?: string;
  currencySymbol?: string;
}): string {
  const {
    items,
    selectedQuestions,
    customMessage,
    customerName = "",
    customerLocation = "",
    originUrl = "",
    currencySymbol = "₹",
  } = params;

  const lines: string[] = [
    "*NAMASTE TANVI COLLECTIONS — NEW SAREE ORDER / ENQUIRY*",
    "",
  ];

  let total = 0;
  items.forEach((item, idx) => {
    const lineTotal = item.price * item.quantity;
    total += lineTotal;
    const itemUrl = originUrl ? `${originUrl.replace(/\/$/, "")}/saree/${item.slug}` : "";
    lines.push(
      `${idx + 1}. *${item.title}* (SKU: ${item.sku})`,
      `   Qty: ${item.quantity} × ${formatINR(item.price, currencySymbol)} = *${formatINR(lineTotal, currencySymbol)}*`,
      `   Measurements: ${item.lengthMeters}m Saree • ${item.widthMeters}m Width • ${item.blouseMeters}m Blouse`,
      `   Fabric: ${item.fabric}`
    );
    if (itemUrl) {
      lines.push(`   View Saree: ${itemUrl}`);
    }
    lines.push("");
  });

  lines.push(`*Estimated Total:* ${formatINR(total, currencySymbol)}`);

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

  lines.push("", "_Sent via Tanvi Collections QR Showcase_");
  return lines.join("\n");
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanPhone = phoneDigits.replace(/[^\d]/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
