import type { Metadata } from "next";
import { BasketBuilder } from "@/components/builder/basket-builder";

export const metadata: Metadata = {
  title: "Build a gift basket",
  description:
    "Choose a handwoven kiondo and fill it with Ugandan coffee, honey, candles and handmade treats. We wrap it and SafeBoda delivers it.",
};

export default function BuildPage() {
  return <BasketBuilder />;
}
