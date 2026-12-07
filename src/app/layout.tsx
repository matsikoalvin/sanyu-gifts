import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";
import { BasketProvider } from "@/components/basket/basket-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "WONK"],
});

export const metadata: Metadata = {
  title: {
    default: "Sanyu — Ugandan gift baskets, delivered in Kampala",
    template: "%s · Sanyu",
  },
  description:
    "Build a gift basket filled with Uganda's best coffee, honey, candles and handmade things. We wrap it, write your note, and a SafeBoda rider brings it to their door — including our seasonal Christmas hamper.",
  keywords: [
    "gift baskets Kampala",
    "Christmas gift baskets Uganda",
    "Uganda gift delivery",
    "corporate gifting Uganda",
    "SafeBoda delivery",
  ],
  openGraph: {
    title: "Sanyu — Ugandan gift baskets, delivered",
    description:
      "Thoughtful gift baskets made in Uganda, delivered across Kampala by SafeBoda. Christmas orders close 18 December.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#173f35",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${fraunces.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <BasketProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </BasketProvider>
      </body>
    </html>
  );
}
