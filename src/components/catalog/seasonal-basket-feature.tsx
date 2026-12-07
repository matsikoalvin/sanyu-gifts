"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Snowflake, Sparkles } from "lucide-react";
import { useBasket } from "@/components/basket/basket-provider";
import { ItemVisual } from "@/components/catalog/item-visual";
import {
  getBase,
  getCurated,
  getItem,
  type CuratedBasket,
} from "@/lib/catalog";
import { formatUGX } from "@/lib/utils";

const HIGHLIGHTS = [
  "Rwenzori coffee, African Queen tea and wildflower honey",
  "Single-origin chocolate, groundnut paste and matooke chips",
  "A hand-poured candle, a handwritten card and gold ribbon",
];

function seasonalTotal(basket: CuratedBasket): number {
  return (
    (getBase(basket.baseId)?.price ?? 0) +
    basket.itemIds.reduce((sum, id) => sum + (getItem(id)?.price ?? 0), 0)
  );
}

function seasonalPoints(basket: CuratedBasket): number {
  return basket.itemIds.reduce(
    (sum, id) => sum + (getItem(id)?.points ?? 0),
    0,
  );
}

export function SeasonalBasketFeature() {
  const router = useRouter();
  const { applyCurated } = useBasket();
  const basket = getCurated("christmas-hamper");

  if (!basket) return null;

  const base = getBase(basket.baseId);
  const items = basket.itemIds
    .map((id) => getItem(id))
    .filter((item) => item !== undefined);
  const total = seasonalTotal(basket);
  const points = seasonalPoints(basket);

  function start() {
    if (!basket) return;
    applyCurated(basket);
    router.push("/build");
  }

  return (
    <section id="christmas" className="container-page scroll-mt-28 py-16 sm:py-20">
      <div className="relative overflow-hidden rounded-[2.5rem] border border-gold/35 bg-parchment/80 shadow-soft">
        <div className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-gold/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-1/3 size-80 rounded-full bg-terracotta/10 blur-3xl" />

        <div className="relative grid lg:grid-cols-[1.02fr_0.98fr]">
          <div className="relative min-h-[22rem] overflow-hidden sm:min-h-[28rem] lg:min-h-[36rem]">
            <Image
              src={basket.image}
              alt={`${basket.name} — a festive Ugandan gift hamper`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/70 via-forest-deep/5 to-transparent" />

            <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-[0.62rem] font-extrabold uppercase tracking-[0.14em] text-forest-deep shadow-lift">
              <Snowflake className="size-3.5" />
              Limited seasonal
            </span>

            <div className="absolute inset-x-5 bottom-5 flex items-center gap-2">
              {items.slice(0, 4).map((item) => (
                <ItemVisual
                  key={item.id}
                  emoji={item.emoji}
                  image={item.image}
                  alt={item.name}
                  tone={item.tone}
                  className="size-11 rounded-full border-2 border-cream/90 shadow-lift sm:size-12"
                  sizes="48px"
                />
              ))}
              <span className="rounded-full bg-cream/90 px-3 py-1.5 text-[0.66rem] font-bold text-forest shadow-sm backdrop-blur">
                +{items.length - 4} more
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
            <span className="eyebrow !text-clay">
              <Snowflake className="size-3.5" />
              Christmas at Sanyu
            </span>
            <h2 className="display mt-3 text-4xl sm:text-5xl">
              A very <span className="text-terracotta">Kampala</span> Christmas.
            </h2>
            <p className="mt-4 max-w-lg text-[0.96rem] leading-relaxed text-muted">
              Send a little warmth across town. Our Christmas hamper is packed
              with the good stuff — coffee, honey, chocolate, a hand-poured
              candle — then wrapped in kraft paper and tied with gold ribbon.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-forest/70">
              {HIGHLIGHTS.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-forest/10 text-forest">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {line}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-y border-forest/10 py-4">
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-forest/40">
                  {base?.name ?? "The Kiondo Grand"} + {items.length} treats
                </p>
                <p className="mt-1 font-display text-3xl font-semibold text-forest-deep tabular-nums">
                  {formatUGX(total)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-3 py-1.5 text-[0.68rem] font-bold text-forest/60">
                <Sparkles className="size-3 text-gold" />
                {points} basket pts
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button type="button" onClick={start} className="btn-primary">
                Send the Christmas hamper
                <ArrowRight className="size-4" />
              </button>
              <Link href="#ready-made" className="btn-secondary">
                Browse all baskets
              </Link>
            </div>

            <p className="mt-4 flex items-center gap-2 text-[0.7rem] font-semibold text-forest/50">
              <Snowflake className="size-3.5 text-clay" />
              Order by 18 December for delivery before Christmas Eve.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
