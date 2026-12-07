"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bike,
  Check,
  ChevronDown,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Phone,
  Receipt,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";
import { useBasket } from "@/components/basket/basket-provider";
import { ItemVisual } from "@/components/catalog/item-visual";
import { KAMPALA_AREAS } from "@/lib/catalog";
import type { ApiError, DeliveryQuote } from "@/lib/types";
import {
  formatDuration,
  formatUGX,
  isValidUgandanPhone,
} from "@/lib/utils";

const ZONES = ["Central", "East", "South"] as const;

type QuoteState = DeliveryQuote | null;

export function CheckoutClient() {
  const router = useRouter();
  const {
    ready,
    base,
    lines,
    quantities,
    note,
    giftWrap,
    basketPrice,
    itemsSubtotal,
    wrapFee,
    basketSubtotal,
    itemCount,
    isEmpty,
    clear,
  } = useBasket();

  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [areaId, setAreaId] = useState("");
  const [landmark, setLandmark] = useState("");
  const [requestCode, setRequestCode] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<"demo" | "cod">("demo");
  const [consent, setConsent] = useState(false);

  const [quote, setQuote] = useState<QuoteState>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const deliveryFee = quote?.amount ?? 0;
  const grandTotal = basketSubtotal + deliveryFee;
  const canQuote = areaId.length > 0 && landmark.trim().length >= 3;

  async function fetchQuote() {
    if (!canQuote || quoteLoading) return;
    setQuoteLoading(true);
    setQuoteError(null);
    setError(null);
    try {
      const response = await fetch("/api/delivery/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ areaId, landmark: landmark.trim() }),
      });
      const data = (await response.json()) as
        | { quote: DeliveryQuote }
        | ApiError;
      if (!response.ok || !("quote" in data)) {
        setQuote(null);
        setQuoteError(
          "error" in data && data.error
            ? data.error
            : "We couldn't get a delivery quote. Please try again.",
        );
        return;
      }
      setQuote(data.quote);
    } catch {
      setQuote(null);
      setQuoteError("Couldn't reach the delivery service. Check your connection.");
    } finally {
      setQuoteLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setErrorDetails([]);

    if (!base || lines.length === 0) {
      setError("Your basket is empty. Add a few treats first.");
      return;
    }
    if (!quote) {
      setError("Get a delivery quote before placing your order.");
      return;
    }
    if (!consent) {
      setError("Please confirm the delivery details before placing the order.");
      return;
    }
    if (!isValidUgandanPhone(senderPhone) || !isValidUgandanPhone(recipientPhone)) {
      setError("Check both phone numbers — they need to be valid Ugandan numbers.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          basket: {
            baseId: base.id,
            items: Object.entries(quantities).map(([id, qty]) => ({ id, qty })),
            note,
            giftWrap,
          },
          recipient: {
            name: recipientName,
            phone: recipientPhone,
            email: recipientEmail.trim() || undefined,
          },
          sender: {
            name: senderName,
            phone: senderPhone,
          },
          delivery: {
            areaId,
            landmark: landmark.trim(),
            quoteId: quote.trackingId,
            requestDeliveryCode: requestCode,
          },
          paymentMethod,
        }),
      });

      const data = (await response.json()) as
        | { order: { reference: string } }
        | ApiError;

      if (!response.ok || !("order" in data)) {
        if ("code" in data && data.code === "QUOTE_EXPIRED") {
          setQuote(null);
          setQuoteError("That quote expired. Please refresh it.");
        }
        setError(
          "error" in data && data.error
            ? data.error
            : "We couldn't place your order. Please try again.",
        );
        const fields =
          "fieldErrors" in data && data.fieldErrors
            ? Object.values(data.fieldErrors).flat()
            : [];
        setErrorDetails(fields);
        return;
      }

      clear();
      router.push(`/orders/${data.order.reference}?new=1`);
    } catch {
      setError("Couldn't reach the checkout. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) {
    return (
      <div className="container-page py-16">
        <div className="h-8 w-56 animate-pulse rounded-full bg-parchment" />
        <div className="mt-4 h-4 w-80 max-w-full animate-pulse rounded-full bg-parchment/70" />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_24rem]">
          <div className="h-96 animate-pulse rounded-[1.75rem] bg-white/50" />
          <div className="h-80 animate-pulse rounded-[1.75rem] bg-white/50" />
        </div>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="container-page py-16 sm:py-24">
        <div className="mx-auto max-w-lg rounded-[2rem] border border-line bg-white/65 p-8 text-center shadow-soft sm:p-12">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-parchment text-forest">
            <ShoppingBasket className="size-8" aria-hidden="true" />
          </span>
          <h1 className="display mt-5 text-3xl">Your basket is still empty.</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Pick a kiondo and fill it with coffee, honey, candles and handmade
            things. We'll be right here when you're ready.
          </p>
          <Link href="/build" className="btn-primary mt-6">
            Build a basket
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-12">
      <Link
        href="/build"
        className="inline-flex items-center gap-2 text-[0.72rem] font-bold uppercase tracking-[0.12em] text-forest/45 transition hover:text-forest"
      >
        <ArrowLeft className="size-3.5" />
        Back to the basket
      </Link>

      <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="eyebrow">Checkout</span>
          <h1 className="display mt-2 text-4xl sm:text-5xl">
            One last <span className="text-terracotta">lovely</span> bit.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            We need a few details to get the basket to their door. The rider will
            call the recipient's number before arriving.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-line bg-white/60 px-3.5 py-2 text-[0.68rem] font-semibold text-forest/55">
          <Lock className="size-3.5 text-forest/50" />
          Demo checkout — no real payment is taken
        </div>
      </div>

      <form
        id="checkout-form"
        onSubmit={handleSubmit}
        className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] xl:gap-9"
      >
        <div className="space-y-5">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-forest text-xs font-extrabold text-cream">
                1
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-forest-deep">
                  Your details
                </h2>
                <p className="text-xs text-muted">
                  So we know who to update about the delivery.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sender-name" className="field-label">
                  Your name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-forest/30" />
                  <input
                    id="sender-name"
                    required
                    autoComplete="name"
                    value={senderName}
                    onChange={(event) => setSenderName(event.target.value)}
                    placeholder="Amina Nakato"
                    className="field !pl-10"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="sender-phone" className="field-label">
                  Your phone
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-forest/30" />
                  <input
                    id="sender-phone"
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={senderPhone}
                    onChange={(event) => setSenderPhone(event.target.value)}
                    placeholder="0772 123 456"
                    className="field !pl-10"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-forest text-xs font-extrabold text-cream">
                2
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-forest-deep">
                  The lucky person
                </h2>
                <p className="text-xs text-muted">
                  The rider will call this number before arriving.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="recipient-name" className="field-label">
                  Their name
                </label>
                <input
                  id="recipient-name"
                  required
                  autoComplete="off"
                  value={recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  placeholder="Mukisa Ssebo"
                  className="field"
                />
              </div>
              <div>
                <label htmlFor="recipient-phone" className="field-label">
                  Their phone
                </label>
                <input
                  id="recipient-phone"
                  required
                  type="tel"
                  inputMode="tel"
                  autoComplete="off"
                  value={recipientPhone}
                  onChange={(event) => setRecipientPhone(event.target.value)}
                  placeholder="0700 987 654"
                  className="field"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="recipient-email" className="field-label">
                  Their email <span className="normal-case text-forest/30">(optional)</span>
                </label>
                <input
                  id="recipient-email"
                  type="email"
                  autoComplete="off"
                  value={recipientEmail}
                  onChange={(event) => setRecipientEmail(event.target.value)}
                  placeholder="For a delivery-code email, if you request one"
                  className="field"
                />
              </div>
            </div>

            <div className="mt-6 grid gap-4 border-t border-line/70 pt-5 sm:grid-cols-2">
              <div>
                <label htmlFor="area" className="field-label">
                  Delivery area
                </label>
                <div className="relative">
                  <select
                    id="area"
                    required
                    value={areaId}
                    onChange={(event) => {
                      setAreaId(event.target.value);
                      setQuote(null);
                      setQuoteError(null);
                    }}
                    className="field appearance-none !pr-10"
                  >
                    <option value="">Choose an area</option>
                    {ZONES.map((zone) => (
                      <optgroup key={zone} label={`${zone} Kampala`}>
                        {KAMPALA_AREAS.filter((area) => area.zone === zone).map(
                          (area) => (
                            <option key={area.id} value={area.id}>
                              {area.name}
                            </option>
                          ),
                        )}
                      </optgroup>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-forest/35" />
                </div>
              </div>
              <div>
                <label htmlFor="landmark" className="field-label">
                  Nearest landmark
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-forest/30" />
                  <input
                    id="landmark"
                    required
                    value={landmark}
                    onChange={(event) => {
                      setLandmark(event.target.value);
                      setQuote(null);
                      setQuoteError(null);
                    }}
                    placeholder="Plot 12 Bukoto Street, near Shell"
                    className="field !pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-line/80 bg-cream/60 p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="flex items-center gap-2 text-[0.78rem] font-bold text-forest">
                    <Bike className="size-4 text-clay" />
                    Live SafeBoda delivery quote
                  </p>
                  <p className="mt-0.5 text-[0.7rem] text-muted">
                    Based on your area and landmark. Required before you order.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchQuote}
                  disabled={!canQuote || quoteLoading}
                  className="btn-secondary shrink-0 !px-4 !py-2.5 !text-xs"
                >
                  {quoteLoading ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Getting quote
                    </>
                  ) : quote ? (
                    <>
                      <Check className="size-3.5" />
                      Refresh quote
                    </>
                  ) : (
                    <>
                      Get delivery quote
                      <ArrowRight className="size-3.5" />
                    </>
                  )}
                </button>
              </div>

              {quoteError && (
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-clay/8 px-3 py-2 text-xs font-semibold text-clay">
                  <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                  {quoteError}
                </p>
              )}

              {quote && (
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-white/80 px-3.5 py-3 text-[0.72rem]">
                  <span className="flex items-center gap-1.5 font-bold text-forest">
                    <Wallet className="size-3.5 text-gold" />
                    {formatUGX(quote.amount)} delivery
                  </span>
                  <span className="text-forest/50">
                    {quote.distanceMeters >= 1000
                      ? `${(quote.distanceMeters / 1000).toFixed(1)} km`
                      : `${quote.distanceMeters} m`}
                  </span>
                  <span className="text-forest/50">
                    ~{formatDuration(quote.durationSeconds)} ride
                  </span>
                  {quote.providerMode === "mock" && (
                    <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[0.58rem] font-extrabold uppercase tracking-[0.1em] text-[#8b651c]">
                      Demo mode
                    </span>
                  )}
                </div>
              )}
              {quote?.providerMode === "mock" && (
                <p className="mt-2 text-[0.66rem] leading-relaxed text-forest/45">
                  Demo mode simulates SafeBoda pricing and status updates. No
                  rider is dispatched and no delivery fee is charged.
                </p>
              )}
            </div>

            <label className="mt-4 flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-line bg-white/60 px-4 py-3.5">
              <span className="flex items-start gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sage text-forest">
                  <ShieldCheck className="size-4" />
                </span>
                <span>
                  <span className="block text-[0.8rem] font-bold text-forest-deep">
                    Ask for a delivery code
                  </span>
                  <span className="mt-0.5 block text-[0.68rem] leading-relaxed text-muted">
                    The recipient gets a short code by SMS. The rider asks for it
                    at the door before handing over the basket. Leave off if
                    they may not have their phone nearby.
                  </span>
                </span>
              </span>
              <span className="relative mt-1 inline-flex shrink-0">
                <input
                  type="checkbox"
                  checked={requestCode}
                  onChange={(event) => setRequestCode(event.target.checked)}
                  className="peer sr-only"
                />
                <span className="block h-6 w-11 rounded-full bg-line transition peer-checked:bg-forest peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold" />
                <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm transition peer-checked:translate-x-5" />
              </span>
            </label>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-forest text-xs font-extrabold text-cream">
                3
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-forest-deep">
                  Payment
                </h2>
                <p className="text-xs text-muted">
                  This is a demo storefront — nothing is charged.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label
                className={`relative flex cursor-pointer gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "demo"
                    ? "border-forest bg-forest/5 shadow-sm"
                    : "border-line bg-white/60 hover:border-forest/30"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="demo"
                  checked={paymentMethod === "demo"}
                  onChange={() => setPaymentMethod("demo")}
                  className="sr-only"
                />
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest text-cream">
                  <CreditCard className="size-4.5" />
                </span>
                <span className="flex-1">
                  <span className="flex items-center gap-2 text-sm font-bold text-forest-deep">
                    Demo Mobile Money
                    <span className="rounded-full bg-gold/25 px-2 py-0.5 text-[0.56rem] font-extrabold uppercase tracking-[0.08em] text-[#8b651c]">
                      Demo
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[0.68rem] leading-relaxed text-muted">
                    Simulates a successful MTN or Airtel Money payment. No money
                    moves.
                  </span>
                </span>
                {paymentMethod === "demo" && (
                  <Check className="absolute right-3 top-3 size-4 text-forest" />
                )}
              </label>

              <label
                className={`relative flex cursor-pointer gap-3 rounded-2xl border p-4 transition ${
                  paymentMethod === "cod"
                    ? "border-forest bg-forest/5 shadow-sm"
                    : "border-line bg-white/60 hover:border-forest/30"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="sr-only"
                />
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sage text-forest">
                  <Wallet className="size-4.5" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-bold text-forest-deep">
                    Pay on delivery
                  </span>
                  <span className="mt-0.5 block text-[0.68rem] leading-relaxed text-muted">
                    Marked as unpaid. In a real build, collect cash or MoMo when
                    the basket arrives.
                  </span>
                </span>
                {paymentMethod === "cod" && (
                  <Check className="absolute right-3 top-3 size-4 text-forest" />
                )}
              </label>
            </div>

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-line/80 bg-cream/50 px-4 py-3 text-[0.72rem] leading-relaxed text-forest/60">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-forest"
                required
              />
              <span>
                I've double-checked the recipient's phone number and landmark.
                I understand the rider will call before arriving, and that a
                second delivery may be charged if nobody can receive the basket.
              </span>
            </label>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-clay/25 bg-clay/8 px-4 py-3 text-sm text-clay"
              >
                <p className="flex items-start gap-2 font-semibold">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {error}
                </p>
                {errorDetails.length > 0 && (
                  <ul className="mt-2 list-inside list-disc space-y-0.5 pl-6 text-xs">
                    {errorDetails.map((detail) => (
                      <li key={detail}>{detail}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <p className="mt-4 flex items-center gap-2 text-[0.68rem] font-semibold text-forest/40">
              <Lock className="size-3.5" />
              Your details are only used to fulfil this delivery.
            </p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-28">
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line/70 px-5 py-4">
              <div>
                <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest/40">
                  In your basket
                </p>
                <p className="font-display text-lg font-semibold text-forest-deep">
                  {base?.name ?? "Gift basket"}
                </p>
              </div>
              <span className="pill !py-1 !text-[0.64rem]">
                {itemCount} {itemCount === 1 ? "treat" : "treats"}
              </span>
            </div>

            <ul className="max-h-72 space-y-3 overflow-y-auto px-5 py-4">
              {lines.map(({ item, qty }) => (
                <li key={item.id} className="flex items-center gap-2.5">
                  <ItemVisual
                    emoji={item.emoji}
                    image={item.image}
                    alt={item.name}
                    tone={item.tone}
                    className="size-10 shrink-0 rounded-lg"
                    emojiClassName="text-lg"
                    sizes="40px"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[0.76rem] font-bold text-forest-deep">
                      {item.name}
                    </p>
                    <p className="text-[0.66rem] text-forest/40">
                      Qty {qty}
                    </p>
                  </div>
                  <span className="text-[0.72rem] font-semibold text-forest/60 tabular-nums">
                    {formatUGX(item.price * qty)}
                  </span>
                </li>
              ))}
            </ul>

            {note && (
              <div className="mx-5 rounded-xl bg-cream/80 px-3.5 py-3">
                <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-forest/40">
                  <Sparkles className="size-3 text-gold" />
                  Your note
                </p>
                <p className="mt-1 line-clamp-3 text-[0.72rem] italic leading-relaxed text-forest/65">
                  “{note}”
                </p>
              </div>
            )}

            <dl className="space-y-2 px-5 py-4 text-[0.78rem]">
              <div className="flex justify-between text-forest/60">
                <dt>Basket &amp; treats</dt>
                <dd className="font-semibold text-forest tabular-nums">
                  {formatUGX(basketPrice + itemsSubtotal)}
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
              <div className="flex justify-between text-forest/60">
                <dt className="flex items-center gap-1.5">
                  <Bike className="size-3.5" />
                  Delivery
                </dt>
                <dd className="font-semibold text-forest tabular-nums">
                  {quote ? formatUGX(deliveryFee) : "Get a quote"}
                </dd>
              </div>
              <div className="flex items-end justify-between border-t border-line/70 pt-3">
                <dt className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-forest/50">
                  Total
                </dt>
                <dd className="font-display text-2xl font-semibold text-forest-deep tabular-nums">
                  {formatUGX(grandTotal)}
                </dd>
              </div>
            </dl>

            <div className="border-t border-line/70 p-5">
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting || !quote}
                className="btn-primary w-full"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Placing your order
                  </>
                ) : quote ? (
                  <>
                    Place order · {formatUGX(grandTotal)}
                    <ArrowRight className="size-4" />
                  </>
                ) : (
                  <>
                    Get a delivery quote first
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>
              <div className="mt-4 flex items-start gap-2 text-[0.66rem] leading-relaxed text-forest/40">
                <Receipt className="mt-0.5 size-3.5 shrink-0" />
                <p>
                  You'll get an order reference and a live tracking page after
                  placing the order.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-forest/35">
            <span className="flex items-center gap-1.5">
              <Bike className="size-3.5" />
              SafeBoda
            </span>
            <span className="size-1 rounded-full bg-gold" />
            <span>Packed by hand</span>
            <span className="size-1 rounded-full bg-gold" />
            <span>Kampala</span>
          </div>
        </aside>
      </form>
    </div>
  );
}
