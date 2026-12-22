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

export const BUYING_TIMELINES = [
  "Buying this week",
  "Upcoming function",
  "Just checking range",
] as const;

export const BUDGET_RANGES = [
  "Under ₹4,000",
  "₹4,000 – ₹7,000",
  "₹7,000+",
  "Bridal / Heirloom",
] as const;

function appendBuyerBlock(
  lines: string[],
  params: {
    referenceCode?: string;
    customerName?: string;
    customerPhone?: string;
    customerLocation?: string;
    verifiedEmail?: string;
    buyingTimeline?: string;
    budgetRange?: string;
  }
) {
  const {
    referenceCode,
    customerName = "",
    customerPhone = "",
    customerLocation = "",
    verifiedEmail = "",
    buyingTimeline = "",
    budgetRange = "",
  } = params;

  lines.push("");
  if (referenceCode) {
    lines.push(`*Verified Enquiry Ref:* #${referenceCode}`);
  }
  if (customerName.trim()) lines.push(`*Name:* ${customerName.trim()}`);
  if (customerPhone.trim()) {
    const clean = customerPhone.replace(/[^\d]/g, "");
    const formatted =
      clean.length === 12 && clean.startsWith("91")
        ? `+91 ${clean.slice(2, 7)} ${clean.slice(7)}`
        : `+${clean}`;
    lines.push(`*Mobile:* ${formatted}`);
  }
  if (customerLocation.trim()) {
    lines.push(`*City / Pincode:* ${customerLocation.trim()}`);
  }
  if (verifiedEmail.trim()) {
    lines.push(`*Verified Account:* ${verifiedEmail.trim()}`);
  }
  if (buyingTimeline.trim()) {
    lines.push(`*Timeline:* ${buyingTimeline.trim()}`);
  }
  if (budgetRange.trim()) {
    lines.push(`*Budget Comfort:* ${budgetRange.trim()}`);
  }
}

export function buildWhatsAppOrderMessage(params: {
  items: CartItem[];
  selectedQuestions: string[];
  customMessage: string;
  customerName?: string;
  customerPhone?: string;
  customerLocation?: string;
  verifiedEmail?: string;
  buyingTimeline?: string;
  budgetRange?: string;
  referenceCode?: string;
  originUrl?: string;
}): string {
  const {
    items,
    selectedQuestions,
    customMessage,
    originUrl = "",
  } = params;

  const lines: string[] = [
    "*NAMASTE TANVI COLLECTIONS — VERIFIED SAREE ENQUIRY*",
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

  appendBuyerBlock(lines, params);

  lines.push("", "_Sent via Tanvi Collections Verified Catalog_");
  return lines.join("\n");
}

export function buildSareeAvailabilityMessage(params: {
  title: string;
  sku: string;
  slug: string;
  originUrl?: string;
  soldOut?: boolean;
  referenceCode?: string;
  customerName?: string;
  customerPhone?: string;
  customerLocation?: string;
  verifiedEmail?: string;
  buyingTimeline?: string;
  budgetRange?: string;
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
  appendBuyerBlock(lines, params);
  return lines.join("\n");
}

export function buildGeneralWhatsAppMessage(params: {
  referenceCode?: string;
  customerName?: string;
  customerPhone?: string;
  customerLocation?: string;
  verifiedEmail?: string;
  buyingTimeline?: string;
  budgetRange?: string;
  customMessage?: string;
}): string {
  const lines = [
    "*NAMASTE TANVI COLLECTIONS — VERIFIED CATALOGUE ENQUIRY*",
    "",
    params.customMessage?.trim()
      ? params.customMessage.trim()
      : "I am browsing your QR Saree Catalog and would like pricing and availability help.",
  ];
  appendBuyerBlock(lines, params);
  return lines.join("\n");
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanPhone = phoneDigits.replace(/[^\d]/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
