import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Add delivery details and get a live SafeBoda quote.",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}
