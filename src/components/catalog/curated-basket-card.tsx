"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Snowflake, Sparkles } from "lucide-react";
import { useBasket } from "@/components/basket/basket-provider";
import { ItemVisual } from "@/components/catalog/item-visual";
import { getBase, getItem, type CuratedBasket } from "@/lib/catalog";
import { formatUGX } from "@/lib/utils";

export function CuratedBasketCard({ basket }: { basket: CuratedBasket }) {
  const router = useRouter();
  const { applyCurated } = useBasket();
  const base = getBase(basket.baseId);
  const items = basket.itemIds
    .map((id) => getItem(id))
    .filter((item) => item !== undefined);
  const total =
    (base?.price ?? 0) + items.reduce((sum, item) => sum + item.price, 0);
  const points = items.reduce((sum, item) => sum + item.points, 0);

  function start() {
    applyCurated(basket);
    router.push("/build");
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line/80 bg-white/65 shadow-soft transition duration-300 hover:-translate-y-1 hover:bg-white">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={basket.image}
          alt={`${basket.name} — a Ugandan gift basket`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/65 via-forest-deep/5 to-transparent" />

        <span className="absolute left-4 top-4 rounded-full bg-forest-deep/85 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-cream backdrop-blur">
          {basket.occasion}
        </span>
        {basket.seasonal && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[0.6rem] font-extrabold uppercase tracking-[0.12em] text-forest-deep shadow-lift">
            <Snowflake className="size-3" />
            Christmas
          </span>
        )}

        <div className="absolute inset-x-4 bottom-3.5 flex items-center gap-1.5">
          {items.slice(0, 3).map((item) => (
            <ItemVisual
              key={item.id}
              emoji={item.emoji}
              image={item.image}
              alt={item.name}
              tone={item.tone}
              className="size-9 rounded-full border-2 border-cream/90 shadow-lift"
              sizes="36px"
            />
          ))}
          {items.length > 3 && (
            <span className="rounded-full bg-cream/90 px-2.5 py-1 text-[0.62rem] font-bold text-forest shadow-sm backdrop-blur">
              +{items.length - 3} more
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 pt-4">
        <h3 className="font-display text-[1.55rem] leading-tight tracking-tight text-forest-deep">
          {basket.name}
        </h3>
        <p className="mt-1 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-clay/80">
          {basket.tagline}
        </p>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
          {basket.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {items.slice(0, 4).map((item) => (
            <span
              key={item.id}
              className="rounded-full border border-line/80 bg-cream/70 px-2.5 py-1 text-[0.66rem] font-semibold text-forest/65"
            >
              {item.name}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-forest/40">
              {base?.name ?? "Basket"} + {items.length} treats
            </p>
            <p className="mt-1 font-display text-xl font-semibold text-forest-deep tabular-nums">
              {formatUGX(total)}
            </p>
          </div>
          <button
            type="button"
            onClick={start}
            className="grid size-11 place-items-center rounded-full bg-forest text-cream transition group-hover:bg-terracotta"
            aria-label={`Start with ${basket.name}`}
          >
            <ArrowRight className="size-4.5" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-line/70 bg-cream/50 px-5 py-2.5 text-[0.64rem] font-semibold text-forest/45">
        <span className="flex items-center gap-1.5">
          <Sparkles className="size-3 text-gold" />
          {points} of {base?.capacity ?? 0} basket points
        </span>
        <button
          type="button"
          onClick={start}
          className="font-bold uppercase tracking-[0.12em] text-clay transition hover:text-forest"
        >
          Customise
        </button>
      </div>
    </article>
  );
}
