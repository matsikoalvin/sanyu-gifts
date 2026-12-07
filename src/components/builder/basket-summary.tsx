"use client";

import Link from "next/link";
import {
  ArrowRight,
  Gift,
  Minus,
  Plus,
  ShoppingBasket,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";
import { useBasket } from "@/components/basket/basket-provider";
import { ItemVisual } from "@/components/catalog/item-visual";
import { WRAP_FEE } from "@/lib/catalog";
import { formatUGX } from "@/lib/utils";

export function BasketSummary({ compact = false }: { compact?: boolean }) {
  const {
    base,
    lines,
    points,
    capacity,
    remaining,
    itemsSubtotal,
    basketPrice,
    wrapFee,
    basketSubtotal,
    note,
    giftWrap,
    setNote,
    setGiftWrap,
    setQuantity,
    removeItem,
    clear,
    isEmpty,
  } = useBasket();

  const fill = capacity > 0 ? Math.min(100, (points / capacity) * 100) : 0;

  return (
    <div className={compact ? "" : "card overflow-hidden"}>
      <div className="flex items-center justify-between gap-3 border-b border-line/70 px-5 py-4">
        <div>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest/40">
            Your basket
          </p>
          <p className="font-display text-lg font-semibold text-forest-deep">
            {base?.name ?? "No basket yet"}
          </p>
        </div>
        {!isEmpty && (
          <button
            type="button"
            onClick={clear}
            className="flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-forest/40 transition hover:bg-clay/5 hover:text-clay"
          >
            <Trash2 className="size-3.5" />
            Clear
          </button>
        )}
      </div>

      <div className="px-5 pt-4">
        <div className="flex items-center justify-between text-[0.7rem] font-semibold">
          <span className="text-forest/55">
            {points} of {capacity || "—"} basket points
          </span>
          <span className={remaining === 0 && points > 0 ? "text-clay" : "text-forest/45"}>
            {points > 0 && remaining > 0
              ? `${remaining} pts left`
              : remaining === 0 && points > 0
                ? "Basket full"
                : "Pick a base to start"}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-line/80">
          <div
            className="h-full rounded-full bg-forest transition-all duration-500"
            style={{ width: `${fill}%` }}
          />
        </div>
      </div>

      <div className="px-5 py-4">
        {lines.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-cream/60 px-4 py-8 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-forest/5 text-forest/40">
              <ShoppingBasket className="size-5" strokeWidth={1.7} />
            </span>
            <p className="mt-3 text-sm font-semibold text-forest/70">
              Your basket is waiting to be filled
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Add coffee, honey, a candle — anything that feels like them.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {lines.map(({ item, qty }) => (
              <li key={item.id} className="flex items-center gap-2.5">
                <ItemVisual
                  emoji={item.emoji}
                  image={item.image}
                  alt={item.name}
                  tone={item.tone}
                  className="size-11 shrink-0 rounded-lg"
                  emojiClassName="text-xl"
                  sizes="44px"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.78rem] font-bold text-forest-deep">
                    {item.name}
                  </p>
                  <p className="text-[0.68rem] font-semibold text-forest/40 tabular-nums">
                    {formatUGX(item.price)} · {item.points} pts
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-full border border-line bg-white px-1 py-0.5">
                  <button
                    type="button"
                    onClick={() => setQuantity(item.id, qty - 1)}
                    className="grid size-6 place-items-center rounded-full text-forest/60 transition hover:bg-forest/5 hover:text-forest"
                    aria-label={`Remove one ${item.name}`}
                  >
                    <Minus className="size-3" />
                  </button>
                  <span className="w-4 text-center text-[0.7rem] font-bold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.id, qty + 1)}
                    className="grid size-6 place-items-center rounded-full text-forest/60 transition hover:bg-forest/5 hover:text-forest"
                    aria-label={`Add one ${item.name}`}
                  >
                    <Plus className="size-3" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="grid size-6 shrink-0 place-items-center rounded-full text-forest/30 transition hover:bg-clay/5 hover:text-clay"
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mx-5 rounded-2xl bg-cream/80 p-4">
        <label htmlFor="gift-note" className="field-label">
          Your handwritten note
        </label>
        <textarea
          id="gift-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          maxLength={280}
          placeholder="For the person who always shows up. Thank you for everything."
          className="field resize-none !bg-white/70 text-sm leading-relaxed"
        />
        <div className="mt-1.5 flex items-center justify-between text-[0.64rem] font-semibold text-forest/35">
          <span className="flex items-center gap-1.5">
            <Sparkles className="size-3 text-gold" />
            Written by hand, on us
          </span>
          <span className="tabular-nums">{note.length}/280</span>
        </div>
      </div>

      <div className="p-5">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-white/60 px-4 py-3">
          <span className="flex items-center gap-3">
            <span className="grid size-8 place-items-center rounded-full bg-rose-soft text-forest/70">
              <Gift className="size-4" strokeWidth={1.8} />
            </span>
            <span>
              <span className="block text-[0.8rem] font-bold text-forest-deep">
                Gift wrap & ribbon
              </span>
              <span className="block text-[0.68rem] text-muted">
                Kraft paper, satin ribbon, wax seal
              </span>
            </span>
          </span>
          <span className="flex items-center gap-2.5">
            <span className="text-[0.72rem] font-semibold text-forest/50 tabular-nums">
              +{formatUGX(WRAP_FEE)}
            </span>
            <span className="relative inline-flex">
              <input
                type="checkbox"
                checked={giftWrap}
                onChange={(event) => setGiftWrap(event.target.checked)}
                className="peer sr-only"
              />
              <span className="block h-6 w-11 rounded-full bg-line transition peer-checked:bg-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold" />
              <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition peer-checked:translate-x-5" />
            </span>
          </span>
        </label>

        <dl className="mt-4 space-y-2 text-[0.82rem]">
          <div className="flex justify-between text-forest/60">
            <dt>Basket</dt>
            <dd className="font-semibold text-forest tabular-nums">
              {formatUGX(basketPrice)}
            </dd>
          </div>
          <div className="flex justify-between text-forest/60">
            <dt>Treats ({lines.length})</dt>
            <dd className="font-semibold text-forest tabular-nums">
              {formatUGX(itemsSubtotal)}
            </dd>
          </div>
          {giftWrap && (
            <div className="flex justify-between text-forest/60">
              <dt>Gift wrap</dt>
              <dd className="font-semibold text-forest tabular-nums">
                {formatUGX(wrapFee)}
              </dd>
            </div>
          )}
          <div className="flex justify-between border-t border-line/70 pt-2.5 text-forest/60">
            <dt className="flex items-center gap-1.5">
              <Truck className="size-3.5" />
              Delivery
            </dt>
            <dd className="text-[0.72rem] font-semibold text-forest/45">
              Quoted at checkout
            </dd>
          </div>
          <div className="flex items-end justify-between border-t border-line/70 pt-3">
            <dt className="text-[0.72rem] font-bold uppercase tracking-[0.12em] text-forest/50">
              Basket total
            </dt>
            <dd className="font-display text-2xl font-semibold text-forest-deep tabular-nums">
              {formatUGX(basketSubtotal)}
            </dd>
          </div>
        </dl>

        <Link
          href="/checkout"
          aria-disabled={isEmpty}
          className={`btn-primary mt-5 w-full ${
            isEmpty ? "pointer-events-none opacity-45" : ""
          }`}
        >
          Continue to delivery
          <ArrowRight className="size-4" />
        </Link>
        <p className="mt-3 text-center text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-forest/35">
          Live SafeBoda quote before you pay
        </p>
      </div>
    </div>
  );
}
