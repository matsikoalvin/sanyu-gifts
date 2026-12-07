"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  Candy,
  Check,
  ChevronDown,
  Coffee,
  Flower2,
  House,
  Mail,
  Minus,
  Plus,
  Search,
  ShoppingBasket,
  Snowflake,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import { useBasket } from "@/components/basket/basket-provider";
import { BasketSummary } from "@/components/builder/basket-summary";
import { ItemVisual } from "@/components/catalog/item-visual";
import {
  BASKET_BASES,
  CATEGORIES,
  CURATED_BASKETS,
  ITEMS,
  type BasketBase,
  type CatalogItem,
  type CategoryId,
} from "@/lib/catalog";
import { formatUGX } from "@/lib/utils";

type Filter = "all" | CategoryId;

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  coffee: Coffee,
  sweets: Candy,
  beauty: Flower2,
  home: House,
  pantry: ShoppingBasket,
  keepsakes: Mail,
};

export function BasketBuilder() {
  const {
    ready,
    base,
    quantities,
    points,
    remaining,
    chooseBase,
    addItem,
    setQuantity,
    applyCurated,
    itemCount,
    basketSubtotal,
    isEmpty,
  } = useBasket();

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [showBases, setShowBases] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    return ITEMS.filter((item) => {
      const matchesFilter = filter === "all" || item.category === filter;
      const matchesSearch =
        !term ||
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.origin.toLowerCase().includes(term);
      return matchesFilter && matchesSearch;
    });
  }, [filter, search]);

  function handleChooseBase(nextBase: BasketBase) {
    const ok = chooseBase(nextBase.id);
    if (!ok) {
      setNotice("Those treats won't fit in a smaller kiondo. Remove something first.");
      return;
    }
    setShowBases(false);
    setNotice(`${nextBase.name} selected. Now fill it with good things.`);
  }

  function handleAdd(item: CatalogItem) {
    const result = addItem(item.id);
    if (result === "no-base") {
      setNotice("Choose a basket size first — then start adding treats.");
      return;
    }
    if (result === "full") {
      setNotice("That's all the basket can hold. Try a bigger kiondo or remove a treat.");
      return;
    }
    if (result === "max") {
      setNotice("Nine of one thing is plenty. Let's mix it up a little.");
    }
  }

  if (!ready) {
    return (
      <div className="container-page py-12">
        <div className="h-10 w-64 animate-pulse rounded-full bg-parchment" />
        <div className="mt-4 h-5 w-96 max-w-full animate-pulse rounded-full bg-parchment/70" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="h-48 animate-pulse rounded-2xl border border-line/60 bg-white/50"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="pb-28 sm:pb-0">
      <div className="border-b border-line/70 bg-white/35">
        <div className="container-page py-8 sm:py-11">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <nav className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-forest/35">
                <Link href="/" className="transition hover:text-forest">
                  Home
                </Link>
                <span>/</span>
                <span className="text-clay">Build a basket</span>
              </nav>
              <h1 className="display mt-4 text-4xl sm:text-5xl">
                Build something <span className="text-terracotta">lovely.</span>
              </h1>
              <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-muted">
                Pick a kiondo, then fill it with Ugandan-made treats. Your note
                and gift wrap make it personal — we take care of the rest.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-forest/55">
              <span className="flex items-center gap-2 rounded-full border border-line bg-white/70 px-3.5 py-2">
                <Sparkles className="size-3.5 text-gold" />
                Handwritten note included
              </span>
              <span className="flex items-center gap-2 rounded-full border border-line bg-white/70 px-3.5 py-2">
                <Bike className="size-3.5 text-clay" />
                SafeBoda delivery
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page py-8 sm:py-12">
        {!base ? (
          <div className="animate-fade-up">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="eyebrow">Step one</span>
                <h2 className="display mt-2 text-3xl sm:text-4xl">
                  Choose your basket.
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                  Every basket is a handwoven kiondo, yours to keep. The points
                  tell you how much it holds — most gifts land between 90 and
                  150 points.
                </p>
              </div>
              <span className="pill shrink-0">3 sizes · from {formatUGX(25000)}</span>
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {BASKET_BASES.map((option) => {
                const tooSmall = points > option.capacity;
                return (
                  <article
                    key={option.id}
                    className="group relative flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-line/80 bg-white/65 shadow-soft transition duration-300 hover:-translate-y-1 hover:bg-white"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <Image
                        src={option.image}
                        alt={`${option.name} — handwoven kiondo basket`}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-deep/55 via-forest-deep/5 to-transparent" />
                      <span className="absolute right-4 top-4 rounded-full bg-cream/90 px-3 py-1.5 text-[0.64rem] font-bold uppercase tracking-[0.1em] text-forest/60 shadow-sm backdrop-blur">
                        {option.capacity} pts
                      </span>
                      <span className="absolute bottom-4 left-4 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-cream/90">
                        {option.bestFor}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-2xl font-semibold text-forest-deep">
                        {option.name}
                      </h3>
                      <p className="mt-2 min-h-10 text-sm leading-relaxed text-muted">
                        {option.description}
                      </p>
                      <div className="mt-auto flex items-center justify-between border-t border-line/70 pt-4">
                        <span className="font-display text-xl font-semibold text-forest-deep tabular-nums">
                          {formatUGX(option.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleChooseBase(option)}
                          disabled={tooSmall}
                          className={
                            tooSmall
                              ? "rounded-full border border-line px-4 py-2.5 text-xs font-bold text-forest/30"
                              : "btn-primary !px-4 !py-2.5 !text-xs"
                          }
                        >
                          {tooSmall ? "Too small for current treats" : "Choose this basket"}
                          {!tooSmall && <ArrowRight className="size-3.5" />}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-10 rounded-[1.6rem] border border-line/80 bg-parchment/50 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest/40">
                    In a hurry? Start from a favourite
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-forest-deep">
                    Load a ready-made basket, then tweak it.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CURATED_BASKETS.filter((basket) => !basket.seasonal)
                    .slice(0, 3)
                    .map((basket) => (
                      <button
                        key={basket.id}
                        type="button"
                        onClick={() => applyCurated(basket)}
                        className="rounded-full border border-forest/15 bg-white/70 px-3.5 py-2 text-xs font-bold text-forest transition hover:border-forest/40 hover:bg-white"
                      >
                        {basket.name}
                      </button>
                    ))}
                  {CURATED_BASKETS.filter((basket) => basket.seasonal).map(
                    (basket) => (
                      <button
                        key={basket.id}
                        type="button"
                        onClick={() => applyCurated(basket)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-3.5 py-2 text-xs font-bold text-[#8b651c] transition hover:border-gold hover:bg-gold/25"
                      >
                        <Snowflake className="size-3.5" />
                        {basket.name}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] xl:gap-10">
            <div>
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line/80 bg-white/65 p-4 shadow-sm sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <ItemVisual
                    emoji={base.emoji}
                    image={base.image}
                    alt={base.name}
                    tone={base.tone}
                    className="size-12 rounded-xl"
                    emojiClassName="text-2xl"
                    sizes="48px"
                  />
                  <div>
                    <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest/40">
                      Your basket
                    </p>
                    <p className="font-display text-lg font-semibold leading-tight text-forest-deep">
                      {base.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="min-w-24">
                    <div className="flex justify-between text-[0.62rem] font-bold text-forest/40">
                      <span>{points} pts</span>
                      <span>{base.capacity} max</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
                      <div
                        className="h-full rounded-full bg-forest transition-all duration-500"
                        style={{
                          width: `${Math.min(100, (points / base.capacity) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowBases((value) => !value)}
                    className="flex items-center gap-1 rounded-full border border-forest/15 bg-white px-3 py-2 text-[0.68rem] font-bold text-forest transition hover:border-forest/30"
                  >
                    Change
                    <ChevronDown
                      className={`size-3.5 transition ${showBases ? "rotate-180" : ""}`}
                    />
                  </button>
                </div>
              </div>

              {showBases && (
                <div className="mt-3 grid gap-3 rounded-2xl border border-line/80 bg-white/60 p-3 sm:grid-cols-3">
                  {BASKET_BASES.map((option) => {
                    const tooSmall = points > option.capacity;
                    const selected = base.id === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={tooSmall || selected}
                        onClick={() => handleChooseBase(option)}
                        className={`rounded-xl border p-3 text-left transition ${
                          selected
                            ? "border-forest bg-forest/5"
                            : tooSmall
                              ? "cursor-not-allowed border-line/60 opacity-45"
                              : "border-line bg-white hover:border-forest/40"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <ItemVisual
                            emoji={option.emoji}
                            image={option.image}
                            alt={option.name}
                            tone={option.tone}
                            className="size-10 rounded-lg"
                            emojiClassName="text-xl"
                            sizes="40px"
                          />
                          {selected && <Check className="size-4 text-forest" />}
                        </div>
                        <p className="mt-2 text-xs font-bold text-forest-deep">
                          {option.name}
                        </p>
                        <p className="text-[0.66rem] text-forest/45">
                          {option.capacity} pts · {formatUGX(option.price)}
                        </p>
                        {tooSmall && (
                          <p className="mt-1 text-[0.6rem] font-bold text-clay">
                            Too small for current treats
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="eyebrow">Step two</span>
                  <h2 className="display mt-2 text-3xl">
                    Fill it with good things.
                  </h2>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-forest/35" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search treats or makers"
                    className="field !py-2.5 !pl-10 !pr-9 !text-sm"
                    aria-label="Search gift items"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute right-2.5 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-forest/40 hover:bg-forest/5 hover:text-forest"
                      aria-label="Clear search"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                    filter === "all"
                      ? "bg-forest text-cream"
                      : "border border-line bg-white/60 text-forest/65 hover:border-forest/30"
                  }`}
                >
                  All treats
                </button>
                {CATEGORIES.map((category) => {
                  const Icon = CATEGORY_ICONS[category.id];
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setFilter(category.id)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                        filter === category.id
                          ? "bg-forest text-cream"
                          : "border border-line bg-white/60 text-forest/65 hover:border-forest/30"
                      }`}
                    >
                      <Icon className="size-3.5" strokeWidth={1.8} />
                      {category.name}
                    </button>
                  );
                })}
              </div>

              {visibleItems.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-line bg-white/50 px-6 py-16 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-forest/5 text-forest/40">
                    <Search className="size-5" />
                  </span>
                  <p className="mt-3 font-display text-xl font-semibold text-forest-deep">
                    Nothing hiding here
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Try another search or browse all treats.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setFilter("all");
                    }}
                    className="btn-secondary mt-5 !py-2.5 !text-xs"
                  >
                    Show everything
                  </button>
                </div>
              ) : (
                <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                  {visibleItems.map((item) => {
                    const qty = quantities[item.id] ?? 0;
                    const category = CATEGORIES.find(
                      (entry) => entry.id === item.category,
                    );
                    const canAddMore = remaining >= item.points && qty < 9;
                    return (
                      <article
                        key={item.id}
                        className={`group flex gap-3.5 rounded-2xl border bg-white/65 p-3.5 transition duration-200 ${
                          qty > 0
                            ? "border-forest/35 shadow-lift"
                            : "border-line/80 hover:-translate-y-0.5 hover:border-forest/25 hover:bg-white"
                        }`}
                      >
                        <ItemVisual
                          emoji={item.emoji}
                          image={item.image}
                          alt={item.name}
                          tone={item.tone}
                          className="size-[5.4rem] shrink-0 rounded-xl"
                          emojiClassName="text-3xl"
                          sizes="88px"
                        />
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-forest/35">
                              {category?.name}
                              <span className="mx-1 text-line">·</span>
                              {item.origin}
                            </p>
                            {item.badge && (
                              <span className="shrink-0 rounded-full bg-gold/25 px-2 py-0.5 text-[0.56rem] font-extrabold uppercase tracking-[0.08em] text-[#8b651c]">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1 font-display text-[1.08rem] font-semibold leading-tight text-forest-deep">
                            {item.name}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[0.7rem] leading-relaxed text-muted">
                            {item.description}
                          </p>
                          <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
                            <div>
                              <p className="text-[0.82rem] font-bold text-forest tabular-nums">
                                {formatUGX(item.price)}
                              </p>
                              <p className="text-[0.6rem] font-semibold text-forest/35">
                                {item.points} basket pts
                              </p>
                            </div>
                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => handleAdd(item)}
                                disabled={!canAddMore}
                                className={`grid size-9 place-items-center rounded-full transition ${
                                  canAddMore
                                    ? "bg-forest text-cream hover:bg-terracotta"
                                    : "cursor-not-allowed bg-line text-forest/25"
                                }`}
                                aria-label={`Add ${item.name} to basket`}
                              >
                                <Plus className="size-4" />
                              </button>
                            ) : (
                              <div className="flex items-center gap-1 rounded-full border border-forest/20 bg-white px-1 py-0.5">
                                <button
                                  type="button"
                                  onClick={() => setQuantity(item.id, qty - 1)}
                                  className="grid size-7 place-items-center rounded-full text-forest/60 transition hover:bg-forest/5 hover:text-forest"
                                  aria-label={`Remove one ${item.name}`}
                                >
                                  <Minus className="size-3" />
                                </button>
                                <span className="w-4 text-center text-xs font-bold tabular-nums">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleAdd(item)}
                                  disabled={!canAddMore}
                                  className={`grid size-7 place-items-center rounded-full transition ${
                                    canAddMore
                                      ? "text-forest/60 hover:bg-forest/5 hover:text-forest"
                                      : "cursor-not-allowed text-forest/20"
                                  }`}
                                  aria-label={`Add another ${item.name}`}
                                >
                                  <Plus className="size-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line/70 bg-parchment/40 px-4 py-3 text-xs leading-relaxed text-forest/55">
                <Bike className="mt-0.5 size-4 shrink-0 text-clay" />
                <p>
                  Delivery isn't charged here. At checkout we'll get a live
                  SafeBoda quote for your recipient's area and show you the exact
                  fee before you place the order.
                </p>
              </div>
            </div>

            <aside
              id="basket-summary"
              className="scroll-mt-28 lg:sticky lg:top-28"
            >
              <BasketSummary />
              <div className="mt-4 flex items-center justify-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-forest/35">
                <span className="size-1 rounded-full bg-gold" />
                Every basket is packed by hand
              </div>
            </aside>
          </div>
        )}
      </div>

      {base && !isEmpty && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-cream/95 px-5 py-3 backdrop-blur-lg sm:hidden">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-forest/40">
                {itemCount} {itemCount === 1 ? "treat" : "treats"} in your basket
              </p>
              <p className="font-display text-xl font-semibold text-forest-deep tabular-nums">
                {formatUGX(basketSubtotal)}
              </p>
            </div>
            <a href="#basket-summary" className="btn-primary !px-5 !py-3 !text-xs">
              Review basket
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-start gap-2.5 rounded-2xl bg-forest-deep px-4 py-3 text-sm text-cream shadow-soft animate-fade-up sm:bottom-8"
        >
          <Sparkles className="mt-0.5 size-4 shrink-0 text-gold" />
          <p className="flex-1 leading-snug">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-cream/40 hover:text-cream"
            aria-label="Dismiss"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
