import React from "react";
import type { Metadata } from "next";
import { CartPageClient } from "@/components/cart/CartPageClient";

export const metadata: Metadata = {
  title: "Your Saree Bag",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartPageClient />;
}
