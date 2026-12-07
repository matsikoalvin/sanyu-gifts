"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bike,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  HelpCircle,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { ItemVisual } from "@/components/catalog/item-visual";
import { OFFICE } from "@/lib/catalog";
import {
  isProblemOrder,
  providerRank,
  statusLabel,
  TERMINAL_STATUSES,
} from "@/lib/status";
import type { Order, OrderEvent } from "@/lib/types";
import { formatDate, formatUGX } from "@/lib/utils";

function timeOf(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Kampala",
  }).format(new Date(value));
}

function headline(order: Order): string {
  if (order.status === "delivered") return "Delivered with care.";
  if (order.status === "in_transit") return "Your gift is on the move.";
  if (order.status === "cancelled") return "This delivery was cancelled.";
  if (order.status === "failed" || order.status === "dispatch_failed") {
    return "This delivery needs a hand.";
  }
  if (order.providerStatus === "DRIVER_ARRIVED_AT_PICKUP") {
    return "Your rider is at the studio.";
  }
  if (order.providerStatus === "DRIVER_ACCEPTED") {
    return `${order.driver?.name.split(" ")[0] ?? "Your rider"} is on the way to us.`;
  }
  if (order.providerStatus === "TRIP_REQUESTED") {
    return "Looking for a nearby rider.";
  }
  return "Your basket is in safe hands.";
}

function statusChip(order: Order): { label: string; className: string } {
  if (order.status === "delivered")
    return { label: "Delivered", className: "bg-sage text-forest-deep" };
  if (order.status === "in_transit")
    return { label: "On the way", className: "bg-gold text-forest-deep" };
  if (order.status === "dispatch_failed")
    return { label: "Needs attention", className: "bg-clay text-cream" };
  if (order.status === "failed" || order.status === "cancelled")
    return {
      label: order.status === "cancelled" ? "Cancelled" : "Delivery issue",
      className: "bg-clay text-cream",
    };
  if (order.providerStatus)
    return {
      label: statusLabel(order.providerStatus),
      className: "bg-cream/15 text-cream ring-1 ring-inset ring-cream/20",
    };
  return { label: "Order received", className: "bg-cream/15 text-cream" };
}

function progressPercent(order: Order): number {
  if (order.status === "delivered") return 100;
  if (isProblemOrder(order.status)) return 20;
  const rank = providerRank(order.providerStatus);
  if (rank < 0) return 8;
  if (rank <= 1) return 18;
  if (rank === 2) return 36;
  if (rank === 3) return 46;
  if (rank === 4) return 72;
  return 100;
}

export function OrderTracker({
  initialOrder,
  isNew,
}: {
  initialOrder: Order;
  isNew: boolean;
}) {
  const [order, setOrder] = useState<Order>(initialOrder);
  const [syncing, setSyncing] = useState(false);
  const [pollError, setPollError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [lastChecked, setLastChecked] = useState<string | null>(null);

  const finished =
    order.status === "delivered" ||
    isProblemOrder(order.status) ||
    TERMINAL_STATUSES.has(order.providerStatus ?? "");

  const refresh = useCallback(async () => {
    try {
      setSyncing(true);
      const response = await fetch(`/api/orders/${order.reference}`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("refresh failed");
      const data = (await response.json()) as { order: Order };
      setOrder(data.order);
      setPollError(null);
      setLastChecked(new Date().toISOString());
    } catch {
      setPollError("We couldn't refresh the latest status. Check your connection.");
    } finally {
      setSyncing(false);
    }
  }, [order.reference]);

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(refresh, 8_000);
    return () => window.clearInterval(timer);
  }, [finished, refresh]);

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(order.reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const progress = progressPercent(order);
  const chip = statusChip(order);
  const rank = providerRank(order.providerStatus);
  const problem = isProblemOrder(order.status);
  const celebrating = isNew && !problem && rank < 2;

  const steps = [
    {
      title: "Order placed",
      description: "We have your details and note.",
      done: true,
      icon: Gift,
      time: order.createdAt,
    },
    {
      title: "Handed to SafeBoda",
      description: "A delivery request has gone out.",
      done: rank >= 0 && order.status !== "dispatch_failed",
      icon: Send,
      time:
        order.events.find((event) => event.status === "TRIP_REQUEST_RECEIVED")
          ?.createdAt ?? order.dispatchedAt,
    },
    {
      title: "Rider assigned",
      description: order.driver
        ? `${order.driver.name} · ${order.driver.vehicle?.sbNumber ?? "SafeBoda"}`
        : "Finding a nearby rider.",
      done: rank >= 2,
      icon: UserRound,
      time: order.events.find((event) => event.status === "DRIVER_ACCEPTED")
        ?.createdAt,
    },
    {
      title:
        rank >= 4
          ? "Basket picked up"
          : rank === 3
            ? "Collecting your basket"
            : "Rider heading to us",
      description:
        rank >= 4
          ? "Your gift is on its way."
          : rank === 3
            ? "Your rider is at the studio."
            : "Your rider is on the way to collect it.",
      done: rank >= 4,
      icon: Bike,
      time:
        order.events.find((event) => event.status === "TRIP_STARTED")
          ?.createdAt ??
        (rank === 3
          ? order.events.find(
              (event) => event.status === "DRIVER_ARRIVED_AT_PICKUP",
            )?.createdAt
          : undefined),
    },
    {
      title: "Delivered",
      description: `Left with ${order.recipientName}.`,
      done: order.status === "delivered",
      icon: CheckCircle2,
      time: order.events.find((event) => event.status === "TRIP_ENDED")
        ?.createdAt,
    },
  ];

  const activeStep = steps.findIndex((step) => !step.done);

  const eventFeed = [...order.events]
    .filter((event) => event.status !== "ORDER_PLACED")
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 6);

  const helpHref = `https://wa.me/${OFFICE.whatsapp}?text=${encodeURIComponent(
    `Hi Sanyu, I need help with order ${order.reference}.`,
  )}`;

  return (
    <div className="container-page py-8 sm:py-12">
      <div className="relative overflow-hidden rounded-[2.2rem] bg-forest-deep px-6 py-8 text-cream shadow-soft sm:px-10 sm:py-10">
        <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-gold/12 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 size-80 rounded-full bg-terracotta/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div>
            <span className="inline-flex items-center gap-2 text-[0.66rem] font-bold uppercase tracking-[0.2em] text-gold">
              <Sparkles className="size-3.5" />
              {order.status === "delivered"
                ? "Order delivered"
                : celebrating
                  ? "Order confirmed"
                  : "Your gift delivery"}
            </span>
            <h1 className="display mt-3 max-w-2xl text-4xl !text-cream sm:text-5xl">
              {celebrating ? "It's in safe hands." : headline(order)}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.78rem] text-cream/55">
              <span>
                Order{" "}
                <button
                  type="button"
                  onClick={copyReference}
                  className="inline-flex items-center gap-1.5 font-bold tracking-wide text-cream transition hover:text-gold"
                  title="Copy order reference"
                >
                  {order.reference}
                  {copied ? (
                    <Check className="size-3.5 text-gold" />
                  ) : (
                    <Copy className="size-3.5 opacity-50" />
                  )}
                </button>
              </span>
              <span className="hidden size-1 rounded-full bg-cream/25 sm:block" />
              <span>Placed {formatDate(order.createdAt)}</span>
              {order.providerMode === "mock" && (
                <>
                  <span className="hidden size-1 rounded-full bg-cream/25 sm:block" />
                  <span className="rounded-full bg-gold/20 px-2.5 py-1 text-[0.58rem] font-extrabold uppercase tracking-[0.12em] text-gold">
                    Demo delivery
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 rounded-2xl border border-cream/15 bg-cream/8 px-4 py-3.5 backdrop-blur-sm lg:items-end">
            <span
              className={`rounded-full px-3 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.1em] ${chip.className}`}
            >
              {chip.label}
            </span>
            <span className="flex items-center gap-1.5 text-[0.68rem] text-cream/45">
              <RefreshCw
                className={`size-3 ${syncing ? "animate-spin" : ""}`}
              />
              {finished
                ? "Final status"
                : lastChecked
                  ? `Updated ${timeOf(lastChecked)}`
                  : "Updates automatically"}
            </span>
          </div>
        </div>

        <div className="relative mt-8 grid gap-4 border-t border-cream/10 pt-6 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream/10">
              <UserRound className="size-4 text-gold" />
            </span>
            <div>
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-cream/40">
                For
              </p>
              <p className="text-sm font-bold">{order.recipientName}</p>
              <a
                href={`tel:${order.recipientPhone}`}
                className="text-[0.72rem] text-cream/55 transition hover:text-gold"
              >
                {order.recipientPhone}
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream/10">
              <MapPin className="size-4 text-gold" />
            </span>
            <div>
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-cream/40">
                Delivering to
              </p>
              <p className="text-sm font-bold">{order.areaName}</p>
              <p className="max-w-56 text-[0.72rem] leading-snug text-cream/55">
                {order.landmark}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream/10">
              <Package className="size-4 text-gold" />
            </span>
            <div>
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-cream/40">
                Order total
              </p>
              <p className="text-sm font-bold tabular-nums">
                {formatUGX(order.total)}
              </p>
              <p className="text-[0.72rem] text-cream/55">
                {order.paymentStatus === "paid"
                  ? "Demo payment received"
                  : "Pay on delivery"}
              </p>
            </div>
          </div>
        </div>

        <div className="relative mt-8">
          <div className="relative h-1 rounded-full bg-cream/15">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gold transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
            <span
              className="absolute -top-2.5 grid size-6 -translate-x-1/2 place-items-center rounded-full bg-gold text-forest-deep shadow transition-all duration-700"
              style={{ left: `${progress}%` }}
            >
              <Bike className="size-3.5" />
            </span>
          </div>
          <div className="mt-3 flex justify-between text-[0.58rem] font-bold uppercase tracking-[0.1em] text-cream/35">
            <span>Placed</span>
            <span>Picked up</span>
            <span>Delivered</span>
          </div>
        </div>
      </div>

      {order.providerMode !== "live" && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-forest/65">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-[#8b651c]" />
          <p>
            <strong className="font-bold text-forest">Demo delivery.</strong>{" "}
            {order.providerMode === "mock"
              ? "SafeBoda statuses are simulated over about two and a half minutes — no rider is dispatched. Set up staging credentials to run the real sandbox."
              : "This order is using SafeBoda's staging sandbox. Status changes are simulated by SafeBoda."}
          </p>
        </div>
      )}

      {problem && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-clay/30 bg-clay/8 px-4 py-3 text-sm text-clay">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-bold">
              {order.status === "cancelled"
                ? "This delivery was cancelled."
                : "We hit a snag arranging this delivery."}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed">
              {order.dispatchError ??
                "Our team can help sort it out. Message us with your order reference."}
            </p>
          </div>
        </div>
      )}

      {pollError && (
        <p className="mt-3 text-center text-xs font-semibold text-clay">
          {pollError}
        </p>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="space-y-5">
          <section className="card p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-forest-deep">
                {order.status === "delivered"
                  ? "Delivery complete"
                  : "On its way to them"}
              </h2>
              <button
                type="button"
                onClick={refresh}
                disabled={syncing}
                className="flex items-center gap-1.5 rounded-full border border-line bg-white/70 px-3 py-1.5 text-[0.66rem] font-bold text-forest/55 transition hover:border-forest/30 hover:text-forest disabled:opacity-50"
              >
                <RefreshCw className={`size-3 ${syncing ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>

            <ol className="mt-6 space-y-0">
              {steps.map((step, index) => {
                const isActive = index === activeStep;
                const isLast = index === steps.length - 1;
                return (
                  <li key={step.title} className="relative flex gap-4">
                    {!isLast && (
                      <span
                        className={`absolute left-[1.1rem] top-10 h-[calc(100%-1.5rem)] w-px ${
                          step.done ? "bg-forest/30" : "bg-line"
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border ${
                        step.done
                          ? "border-forest bg-forest text-cream"
                          : isActive
                            ? "border-gold bg-gold/20 text-forest"
                            : "border-line bg-cream text-forest/30"
                      }`}
                    >
                      {step.done ? (
                        <Check className="size-4" strokeWidth={2.5} />
                      ) : (
                        <step.icon className="size-4" strokeWidth={1.8} />
                      )}
                    </span>
                    <div className={`flex-1 pb-7 ${isLast ? "pb-0" : ""}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p
                          className={`text-sm font-bold ${
                            step.done || isActive
                              ? "text-forest-deep"
                              : "text-forest/40"
                          }`}
                        >
                          {step.title}
                          {isActive && !problem && !isLast && (
                            <span className="ml-2 rounded-full bg-gold/25 px-2 py-0.5 text-[0.54rem] font-extrabold uppercase tracking-[0.1em] text-[#8b651c]">
                              In progress
                            </span>
                          )}
                        </p>
                        {step.time && (
                          <span className="text-[0.66rem] font-semibold text-forest/35 tabular-nums">
                            {timeOf(step.time)}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="card p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-forest-deep">
                In the basket
              </h2>
              <span className="pill !py-1 !text-[0.64rem]">
                {order.basketName}
              </span>
            </div>

            <ul className="mt-5 space-y-3">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3">
                  <ItemVisual
                    emoji={item.emoji}
                    image={item.image}
                    alt={item.name}
                    tone="gold"
                    className="size-11 shrink-0 rounded-lg"
                    emojiClassName="text-xl"
                    sizes="44px"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-forest-deep">
                      {item.name}
                    </p>
                    <p className="text-[0.68rem] text-forest/40">
                      Qty {item.qty} · {item.points} pts
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-forest/65 tabular-nums">
                    {formatUGX(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>

            {order.note && (
              <div className="mt-5 rounded-2xl border border-line/70 bg-cream/70 p-4">
                <p className="flex items-center gap-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest/40">
                  <Sparkles className="size-3 text-gold" />
                  Handwritten note
                </p>
                <p className="mt-2 font-display text-[1.02rem] italic leading-relaxed text-forest/75">
                  “{order.note}”
                </p>
              </div>
            )}

            <dl className="mt-5 space-y-2 border-t border-line/70 pt-4 text-[0.8rem]">
              <div className="flex justify-between text-forest/55">
                <dt>Basket &amp; treats</dt>
                <dd className="font-semibold text-forest tabular-nums">
                  {formatUGX(order.subtotal)}
                </dd>
              </div>
              {order.wrapFee > 0 && (
                <div className="flex justify-between text-forest/55">
                  <dt>Gift wrap</dt>
                  <dd className="font-semibold text-forest tabular-nums">
                    {formatUGX(order.wrapFee)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between text-forest/55">
                <dt>SafeBoda delivery</dt>
                <dd className="font-semibold text-forest tabular-nums">
                  {formatUGX(order.deliveryFee)}
                </dd>
              </div>
              <div className="flex items-end justify-between border-t border-line/70 pt-3">
                <dt className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-forest/45">
                  Total
                </dt>
                <dd className="font-display text-2xl font-semibold text-forest-deep tabular-nums">
                  {formatUGX(order.total)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="card p-5 sm:p-7">
            <h2 className="font-display text-2xl font-semibold text-forest-deep">
              Delivery details
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest/35">
                  Recipient
                </p>
                <p className="mt-1.5 text-sm font-bold text-forest-deep">
                  {order.recipientName}
                </p>
                <a
                  href={`tel:${order.recipientPhone}`}
                  className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-forest/55 transition hover:text-forest"
                >
                  <Phone className="size-3" />
                  {order.recipientPhone}
                </a>
                {order.recipientEmail && (
                  <p className="mt-0.5 text-xs text-forest/45">
                    {order.recipientEmail}
                  </p>
                )}
              </div>
              <div>
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest/35">
                  Address
                </p>
                <p className="mt-1.5 text-sm font-bold text-forest-deep">
                  {order.areaName}, Kampala
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-forest/55">
                  {order.landmark}
                </p>
              </div>
              <div>
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest/35">
                  Sender
                </p>
                <p className="mt-1.5 text-sm font-bold text-forest-deep">
                  {order.senderName}
                </p>
                <p className="mt-0.5 text-xs text-forest/55">
                  {order.senderPhone}
                </p>
              </div>
              <div>
                <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest/35">
                  Picked up from
                </p>
                <p className="mt-1.5 text-sm font-bold text-forest-deep">
                  {OFFICE.name}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-forest/55">
                  {OFFICE.address}
                </p>
              </div>
            </div>
          </section>

          {eventFeed.length > 0 && (
            <section className="card p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-forest-deep">
                  Delivery updates
                </h2>
                <span className="text-[0.6rem] font-bold uppercase tracking-[0.12em] text-forest/35">
                  Latest first
                </span>
              </div>
              <ul className="mt-4 space-y-3">
                {eventFeed.map((event) => (
                  <EventRow key={`${event.status}-${event.createdAt}`} event={event} />
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28">
          <div className="card p-5">
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-forest/40">
              Your rider
            </p>
            {order.driver ? (
              <div className="mt-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-forest text-cream">
                    <Bike className="size-5" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-semibold text-forest-deep">
                      {order.driver.name}
                    </p>
                    <p className="text-xs text-forest/45">
                      {order.driver.vehicle?.sbNumber ?? "SafeBoda rider"}
                      {order.driver.vehicle?.type
                        ? ` · ${order.driver.vehicle.type}`
                        : ""}
                    </p>
                  </div>
                </div>
                <a
                  href={`tel:${order.driver.phoneNumber}`}
                  className="btn-secondary mt-4 w-full !py-2.5 !text-xs"
                >
                  <Phone className="size-3.5" />
                  Call {order.driver.name.split(" ")[0]}
                </a>
              </div>
            ) : (
              <div className="mt-3 rounded-xl bg-cream/70 px-4 py-5 text-center">
                <span className="relative mx-auto grid size-12 place-items-center rounded-full bg-sage text-forest">
                  <span className="absolute inset-0 animate-ping rounded-full bg-sage opacity-50" />
                  <Bike className="relative size-5" />
                </span>
                <p className="mt-3 text-sm font-bold text-forest/70">
                  Finding the perfect rider
                </p>
                <p className="mt-1 text-[0.7rem] leading-relaxed text-muted">
                  We'll show their name and number here as soon as they accept.
                </p>
              </div>
            )}

            <div className="mt-4 border-t border-line/70 pt-4">
              {order.trackingUrl ? (
                <a
                  href={order.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary w-full !py-2.5 !text-xs"
                >
                  <MapPin className="size-3.5" />
                  Open live rider map
                </a>
              ) : (
                <div className="rounded-xl bg-cream/60 px-3.5 py-3 text-[0.7rem] leading-relaxed text-forest/50">
                  <p className="flex items-center gap-1.5 font-bold text-forest/65">
                    <Clock className="size-3.5 text-clay" />
                    {order.providerMode === "mock"
                      ? "Demo tracking"
                      : "Live map"}
                  </p>
                  <p className="mt-1">
                    {order.providerMode === "mock"
                      ? order.status === "delivered"
                        ? "This simulated delivery is complete. No real rider was dispatched."
                        : "The status on this page updates automatically as the simulated ride progresses."
                      : order.status === "delivered"
                        ? "The live map closes once the basket is delivered."
                        : "The rider's map link appears here once they accept the trip."}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="card p-5">
            <p className="flex items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-forest/40">
              <ShieldCheck className="size-3.5 text-forest/50" />
              Delivery code
            </p>

            {order.providerMode === "mock" ? (
              order.demoDeliveryCode ? (
                <div className="mt-3">
                  <p className="text-xs leading-relaxed text-muted">
                    Share this with {order.recipientName.split(" ")[0]} only. The
                    rider asks for it before handing over the basket.
                  </p>
                  <div className="mt-3 rounded-xl border border-dashed border-forest/25 bg-cream/70 py-4 text-center">
                    <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-forest/40">
                      Demo code
                    </p>
                    <p className="mt-1 font-display text-4xl font-semibold tracking-[0.24em] text-forest-deep">
                      {order.demoDeliveryCode}
                    </p>
                  </div>
                </div>
              ) : order.deliveryCodeStatus === "confirmed" ||
                order.status === "delivered" ? (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-sage px-3.5 py-3 text-sm font-semibold text-forest">
                  <CheckCircle2 className="size-4" />
                  Code confirmed at the door
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-cream/70 px-3.5 py-3 text-xs leading-relaxed text-forest/55">
                  Your demo code appears here once the rider has picked up the
                  basket.
                </p>
              )
            ) : order.deliveryCodeStatus ? (
              <div className="mt-3 space-y-2">
                <p className="text-xs leading-relaxed text-muted">
                  {order.deliveryCodeStatus === "pending" &&
                    `A short code will be sent to ${order.recipientName} by SMS when the rider starts the trip.`}
                  {order.deliveryCodeStatus === "ready" &&
                    `The code has been sent to ${order.recipientName} by SMS. For safety, we never display it here.`}
                  {order.deliveryCodeStatus === "confirmed" &&
                    "The recipient shared the code and the delivery is confirmed."}
                  {order.deliveryCodeStatus === "expired" &&
                    "The delivery code expired before the drop. Please contact support."}
                </p>
                <span className="inline-flex rounded-full bg-sage px-2.5 py-1 text-[0.58rem] font-extrabold uppercase tracking-[0.1em] text-forest">
                  {order.deliveryCodeStatus}
                </span>
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-cream/70 px-3.5 py-3 text-xs leading-relaxed text-forest/55">
                No delivery code was requested for this order.
              </p>
            )}
          </div>

          <div className="rounded-[1.5rem] border border-line bg-parchment/60 p-5">
            <span className="grid size-9 place-items-center rounded-full bg-white/70 text-clay">
              <HelpCircle className="size-4" />
            </span>
            <p className="mt-3 font-display text-lg font-semibold text-forest-deep">
              Need a human?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Message us with your order reference and we'll sort it out.
            </p>
            <a
              href={helpHref}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary mt-4 w-full !py-2.5 !text-xs"
            >
              WhatsApp Sanyu
              <ArrowRight className="size-3.5" />
            </a>
          </div>

          <div className="text-center">
            <Link
              href="/build"
              className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-forest/40 transition hover:text-forest"
            >
              Send another basket
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function EventRow({ event }: { event: OrderEvent }) {
  return (
    <li className="flex items-start gap-3">
      <span
        className={`mt-1.5 size-1.5 shrink-0 rounded-full ${
          event.source === "safeboda" ? "bg-gold" : "bg-forest/30"
        }`}
      />
      <div className="flex-1">
        <p className="text-[0.76rem] font-semibold text-forest/70">
          {event.label}
        </p>
        <p className="mt-0.5 text-[0.62rem] text-forest/35">
          {event.source === "safeboda" ? "SafeBoda" : "Sanyu"} ·{" "}
          {timeOf(event.createdAt)}
        </p>
      </div>
    </li>
  );
}
