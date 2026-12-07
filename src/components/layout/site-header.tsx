"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, ShoppingBasket, Snowflake, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useBasket } from "@/components/basket/basket-provider";
import { cn, formatUGX } from "@/lib/utils";

const NAV = [
  { href: "/build", label: "Build a basket" },
  { href: "/#ready-made", label: "Ready-made" },
  { href: "/#christmas", label: "Christmas" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#delivery", label: "Delivery" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { ready, base, itemCount, basketSubtotal } = useBasket();
  const basketCount = itemCount + (base ? 1 : 0);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="relative z-50">
      <div className="bg-forest-deep text-cream">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[0.68rem] font-semibold uppercase tracking-[0.16em]">
          <p className="flex items-center gap-2 truncate">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-gold" />
            </span>
            Same-day delivery in Kampala
          </p>
          <p className="hidden items-center gap-2 text-cream/70 sm:flex">
            <Snowflake className="size-3.5 text-gold" />
            Christmas orders close 18 December
          </p>
        </div>
      </div>

      <div className="sticky top-0 z-50 border-b border-line/70 bg-cream/90 backdrop-blur-xl">
        <div className="container-page flex h-[4.6rem] items-center justify-between gap-4">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2.5 text-sm font-semibold text-forest/75 transition hover:bg-forest/5 hover:text-forest"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/build"
              className="group relative hidden items-center gap-2.5 rounded-full border border-forest/15 bg-white/70 py-2 pl-3 pr-4 text-sm font-bold text-forest transition hover:border-forest/30 hover:bg-white sm:flex"
            >
              <span className="relative grid size-8 place-items-center rounded-full bg-forest text-cream">
                <ShoppingBasket className="size-4" strokeWidth={1.8} />
                {ready && basketCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.62rem] font-extrabold text-forest-deep">
                    {basketCount}
                  </span>
                )}
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-forest/50">
                  Your basket
                </span>
                <span className="tabular-nums">
                  {ready && basketCount > 0 ? formatUGX(basketSubtotal) : "Empty"}
                </span>
              </span>
            </Link>

            <Link
              href="/build"
              className="btn-primary hidden !px-5 !py-2.5 md:inline-flex"
            >
              Start gifting
              <ArrowRight className="size-4" strokeWidth={2.2} />
            </Link>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="grid size-11 place-items-center rounded-full border border-forest/15 bg-white/70 text-forest lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-[6.85rem] bottom-0 z-40 overflow-y-auto border-t border-line bg-cream px-5 pb-10 pt-6 lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {NAV.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-line/70 py-5 text-lg font-semibold text-forest"
              >
                <span>{item.label}</span>
                <span className="font-display text-sm text-clay/50">
                  0{index + 1}
                </span>
              </Link>
            ))}
          </nav>

          <div className="mt-8 rounded-2xl border border-line bg-white/60 p-5">
            <div className="flex items-center justify-between text-sm font-semibold text-forest/70">
              <span>Your basket</span>
              <span className="tabular-nums text-forest">
                {ready && basketCount > 0 ? formatUGX(basketSubtotal) : "Empty"}
              </span>
            </div>
            <Link
              href="/build"
              onClick={() => setOpen(false)}
              className={cn(
                "btn-primary mt-4 w-full",
                !ready || basketCount === 0 ? "pointer-events-none opacity-50" : "",
              )}
            >
              {itemCount > 0 ? "Review your basket" : "Build a basket"}
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <p className="mt-8 text-center text-xs font-semibold uppercase tracking-[0.18em] text-forest/45">
            Curated in Kampala · Delivered by SafeBoda
          </p>
        </div>
      )}
    </header>
  );
}
