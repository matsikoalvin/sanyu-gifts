import { randomBytes, randomUUID } from "node:crypto";
import { WRAP_FEE, getItem } from "@/lib/catalog";
import { getDb, type OrderEventRow, type OrderItemRow, type OrderRow } from "@/lib/db";
import { buildDestination } from "@/lib/delivery";
import {
  bookDelivery,
  friendlyDeliveryError,
  getTrip,
  mockTripSnapshot,
  providerMode,
} from "@/lib/safeboda";
import {
  orderStatusFromProvider,
  providerRank,
  statusLabel,
  TERMINAL_STATUSES,
} from "@/lib/status";
import { deleteQuote, getQuote } from "@/lib/quotes";
import type {
  Driver,
  Order,
  OrderItemLine,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProviderMode,
} from "@/lib/types";
import type { CreateOrderInput } from "@/lib/validation";

const REFERENCE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export class OrderError extends Error {
  code: string;
  status: number;
  fieldErrors?: Record<string, string[]>;

  constructor(
    code: string,
    message: string,
    status = 400,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "OrderError";
    this.code = code;
    this.status = status;
    this.fieldErrors = errors;
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

function newReference(): string {
  const db = getDb();
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const bytes = randomBytes(6);
    let code = "";
    for (let index = 0; index < 6; index += 1) {
      code += REFERENCE_ALPHABET[bytes[index] % REFERENCE_ALPHABET.length];
    }
    const reference = `SY-${code}`;
    const exists = db
      .prepare("SELECT 1 FROM orders WHERE reference = ?")
      .get(reference);
    if (!exists) return reference;
  }
  throw new OrderError(
    "REFERENCE_ERROR",
    "Could not create an order reference. Please try again.",
    500,
  );
}

function insertEvent(
  orderId: string,
  status: string,
  label: string,
  source: "system" | "safeboda" | "rider",
  timestamp = nowIso(),
): void {
  getDb()
    .prepare(`
      INSERT OR IGNORE INTO order_events
        (order_id, status, label, source, event_timestamp, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(orderId, status, label, source, timestamp, nowIso());
}

type OrderInsert = {
  id: string;
  reference: string;
  status: string;
  provider_mode: ProviderMode;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  subtotal: number;
  delivery_fee: number;
  wrap_fee: number;
  total: number;
  basket_base_id: string;
  basket_name: string;
  basket_capacity: number;
  note: string;
  gift_wrap: number;
  sender_name: string;
  sender_phone: string;
  recipient_name: string;
  recipient_phone: string;
  recipient_email: string | null;
  area_name: string;
  landmark: string;
  address: string;
  lat: number;
  lng: number;
  created_at: string;
  updated_at: string;
};

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const db = getDb();
  const destination = buildDestination(input.delivery.areaId, input.delivery.landmark);
  if (!destination) {
    throw new OrderError("INVALID_AREA", "Choose a delivery area we cover.", 422);
  }

  const quote = getQuote(input.delivery.quoteId);
  if (!quote) {
    throw new OrderError(
      "QUOTE_EXPIRED",
      "That delivery quote has expired. Refresh the quote and try again.",
      409,
    );
  }
  if (new Date(quote.expires_at).getTime() < Date.now() + 10_000) {
    deleteQuote(quote.tracking_id);
    throw new OrderError(
      "QUOTE_EXPIRED",
      "That delivery quote has expired. Refresh the quote and try again.",
      409,
    );
  }
  if (
    quote.area_id !== destination.area.id ||
    quote.landmark.toLowerCase() !== input.delivery.landmark.toLowerCase()
  ) {
    throw new OrderError(
      "QUOTE_MISMATCH",
      "The delivery address changed after the quote. Please refresh the quote.",
      409,
    );
  }
  const activeProviderMode = providerMode();
  if (quote.provider_mode !== activeProviderMode) {
    throw new OrderError(
      "QUOTE_STALE",
      "Our delivery setup changed. Please refresh the quote and try again.",
      409,
    );
  }

  const basketRow = db
    .prepare("SELECT * FROM baskets WHERE id = ? AND active = 1")
    .get(input.basket.baseId) as
    | {
        id: string;
        name: string;
        price: number;
        capacity: number;
      }
    | undefined;
  if (!basketRow) {
    throw new OrderError("INVALID_BASKET", "That basket is no longer available.", 422);
  }

  const itemRows = db
    .prepare(
      `SELECT id, name, price, points, emoji, image FROM items
       WHERE active = 1 AND id IN (${input.basket.items.map(() => "?").join(",")})`,
    )
    .all(...input.basket.items.map((item) => item.id)) as {
    id: string;
    name: string;
    price: number;
    points: number;
    emoji: string;
    image: string;
  }[];

  if (itemRows.length !== input.basket.items.length) {
    throw new OrderError(
      "INVALID_ITEM",
      "One of those treats is no longer available. Please refresh and try again.",
      422,
    );
  }

  const itemMap = new Map(itemRows.map((row) => [row.id, row]));
  let itemTotal = 0;
  let points = 0;
  const lines: OrderItemLine[] = input.basket.items.map((inputItem) => {
    const row = itemMap.get(inputItem.id);
    if (!row) {
      throw new OrderError("INVALID_ITEM", "That treat is unavailable.", 422);
    }
    itemTotal += row.price * inputItem.qty;
    points += row.points * inputItem.qty;
    return {
      id: row.id,
      name: row.name,
      price: row.price,
      qty: inputItem.qty,
      points: row.points,
      emoji: row.emoji,
      image: row.image,
    };
  });

  if (points > basketRow.capacity) {
    throw new OrderError(
      "BASKET_FULL",
      "Those treats don't fit in the chosen basket. Remove something or choose a bigger kiondo.",
      422,
    );
  }

  const wrapFee = input.basket.giftWrap ? WRAP_FEE : 0;
  const subtotal = basketRow.price + itemTotal;
  const total = subtotal + wrapFee + quote.amount;
  const orderId = randomUUID();
  const reference = newReference();
  const createdAt = nowIso();
  const paymentStatus: PaymentStatus =
    input.paymentMethod === "demo" ? "paid" : "pending";

  const orderInsert: OrderInsert = {
    id: orderId,
    reference,
    status: "pending",
    provider_mode: quote.provider_mode as ProviderMode,
    payment_method: input.paymentMethod,
    payment_status: paymentStatus,
    subtotal,
    delivery_fee: quote.amount,
    wrap_fee: wrapFee,
    total,
    basket_base_id: basketRow.id,
    basket_name: basketRow.name,
    basket_capacity: basketRow.capacity,
    note: input.basket.note,
    gift_wrap: input.basket.giftWrap ? 1 : 0,
    sender_name: input.sender.name,
    sender_phone: input.sender.phone,
    recipient_name: input.recipient.name,
    recipient_phone: input.recipient.phone,
    recipient_email: input.recipient.email ?? null,
    area_name: destination.area.name,
    landmark: input.delivery.landmark,
    address: destination.address,
    lat: destination.lat,
    lng: destination.lng,
    created_at: createdAt,
    updated_at: createdAt,
  };

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      id, reference, status, provider_mode, payment_method, payment_status,
      subtotal, delivery_fee, wrap_fee, total, basket_base_id, basket_name,
      basket_capacity, note, gift_wrap, sender_name, sender_phone,
      recipient_name, recipient_phone, recipient_email, area_name, landmark,
      address, lat, lng, created_at, updated_at
    ) VALUES (
      @id, @reference, @status, @provider_mode, @payment_method, @payment_status,
      @subtotal, @delivery_fee, @wrap_fee, @total, @basket_base_id, @basket_name,
      @basket_capacity, @note, @gift_wrap, @sender_name, @sender_phone,
      @recipient_name, @recipient_phone, @recipient_email, @area_name, @landmark,
      @address, @lat, @lng, @created_at, @updated_at
    )
  `);

  const insertLine = db.prepare(`
    INSERT INTO order_items (order_id, item_id, name, price, qty, points, emoji, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    insertOrder.run(orderInsert);
    for (const line of lines) {
      insertLine.run(
        orderId,
        line.id,
        line.name,
        line.price,
        line.qty,
        line.points,
        line.emoji,
        line.image,
      );
    }
    insertEvent(orderId, "ORDER_PLACED", "Order placed", "system", createdAt);
    if (paymentStatus === "paid") {
      insertEvent(
        orderId,
        "PAYMENT_RECEIVED",
        "Demo payment confirmed",
        "system",
        createdAt,
      );
    }
    deleteQuote(quote.tracking_id);
  })();

  await dispatchOrder(orderId, input);

  const order = await getOrderByReference(reference, false);
  if (!order) {
    throw new OrderError(
      "ORDER_NOT_FOUND",
      "The order was created but could not be loaded.",
      500,
    );
  }
  return order;
}

async function dispatchOrder(
  orderId: string,
  input: CreateOrderInput,
): Promise<void> {
  const db = getDb();
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as
    | OrderRow
    | undefined;
  if (!row) return;

  const dispatchedAt = nowIso();
  db.prepare(`
    UPDATE orders
    SET status = 'dispatching', dispatched_at = ?, updated_at = ?
    WHERE id = ?
  `).run(dispatchedAt, dispatchedAt, orderId);
  insertEvent(
    orderId,
    "DISPATCHING",
    "Handing your basket to SafeBoda",
    "system",
    dispatchedAt,
  );

  try {
    const trip = await bookDelivery({
      trackingId: row.tracking_id ?? input.delivery.quoteId,
      orderReference: row.reference,
      idempotencyKey: row.id,
      customer: { name: row.sender_name, phone: row.sender_phone },
      recipient: {
        name: row.recipient_name,
        phone: row.recipient_phone,
        email: row.recipient_email,
      },
      requestDeliveryCode: input.delivery.requestDeliveryCode,
    });

    db.prepare(`
      UPDATE orders
      SET tracking_id = ?, provider_status = ?, provider_mode = ?,
          status = ?, dispatch_error = NULL, updated_at = ?
      WHERE id = ?
    `).run(
      trip.trackingId,
      trip.status,
      trip.providerMode,
      orderStatusFromProvider(trip.status),
      nowIso(),
      orderId,
    );

    insertEvent(
      orderId,
      trip.status,
      statusLabel(trip.status),
      "safeboda",
    );

    if (trip.providerMode === "mock") {
      syncMockOrder(orderId);
    }
  } catch (error) {
    const message = friendlyDeliveryError(error);
    db.prepare(`
      UPDATE orders
      SET status = 'dispatch_failed', dispatch_error = ?, updated_at = ?
      WHERE id = ?
    `).run(message, nowIso(), orderId);
    insertEvent(
      orderId,
      "DISPATCH_FAILED",
      "Delivery needs attention",
      "system",
    );
  }
}

function parseDriver(raw: string | null): Driver | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Driver;
    if (typeof parsed?.name === "string" && typeof parsed?.phoneNumber === "string") {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

function mapOrder(row: OrderRow, demoDeliveryCode: string | null): Order {
  const db = getDb();
  const items = db
    .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC")
    .all(row.id) as OrderItemRow[];
  const events = db
    .prepare(
      "SELECT * FROM order_events WHERE order_id = ? ORDER BY event_timestamp ASC, id ASC",
    )
    .all(row.id) as OrderEventRow[];

  return {
    id: row.id,
    reference: row.reference,
    status: row.status as OrderStatus,
    providerStatus: row.provider_status,
    providerMode: row.provider_mode as ProviderMode,
    paymentMethod: row.payment_method as PaymentMethod,
    paymentStatus: row.payment_status as PaymentStatus,
    subtotal: row.subtotal,
    deliveryFee: row.delivery_fee,
    wrapFee: row.wrap_fee,
    total: row.total,
    basketBaseId: row.basket_base_id,
    basketName: row.basket_name,
    basketCapacity: row.basket_capacity,
    note: row.note,
    giftWrap: row.gift_wrap === 1,
    senderName: row.sender_name,
    senderPhone: row.sender_phone,
    recipientName: row.recipient_name,
    recipientPhone: row.recipient_phone,
    recipientEmail: row.recipient_email,
    areaName: row.area_name,
    landmark: row.landmark,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    trackingId: row.tracking_id,
    trackingUrl: row.tracking_url,
    driver: parseDriver(row.driver_json),
    deliveryStatus:
      row.delivery_status === "delivered" || row.delivery_status === "undelivered"
        ? row.delivery_status
        : null,
    deliveryCodeStatus: row.delivery_code_status,
    lastLat: row.last_lat,
    lastLng: row.last_lng,
    dispatchError: row.dispatch_error,
    createdAt: row.created_at,
    dispatchedAt: row.dispatched_at,
    updatedAt: row.updated_at,
    demoDeliveryCode,
    items: items.map((item) => ({
      id: item.item_id,
      name: item.name,
      price: item.price,
      qty: item.qty,
      points: item.points,
      emoji: item.emoji,
      image: item.image || getItem(item.item_id)?.image || "",
    })),
    events: events.map((event) => ({
      status: event.status,
      label: event.label,
      source:
        event.source === "safeboda" || event.source === "rider"
          ? event.source
          : "system",
      createdAt: event.event_timestamp,
    })),
  };
}

function syncMockOrder(orderId: string): string | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as
    | OrderRow
    | undefined;
  if (!row || row.provider_mode !== "mock" || !row.dispatched_at) return null;

  const snapshot = mockTripSnapshot(row.dispatched_at, {
    lat: row.lat,
    lng: row.lng,
    address: row.address,
  });
  const nextStatus = orderStatusFromProvider(snapshot.status);

  db.prepare(`
    UPDATE orders
    SET provider_status = ?, status = ?, driver_json = ?,
        delivery_status = ?, delivery_code_status = ?, last_lat = ?, last_lng = ?,
        updated_at = ?
    WHERE id = ?
  `).run(
    snapshot.status,
    nextStatus,
    snapshot.driver ? JSON.stringify(snapshot.driver) : null,
    snapshot.deliveryStatus,
    snapshot.deliveryCodeStatus,
    snapshot.lastLat,
    snapshot.lastLng,
    nowIso(),
    row.id,
  );

  insertEvent(
    row.id,
    snapshot.status,
    statusLabel(snapshot.status),
    "safeboda",
  );

  return snapshot.deliveryCode;
}

export async function getOrderByReference(
  reference: string,
  sync = true,
): Promise<Order | null> {
  const db = getDb();
  let row = db
    .prepare("SELECT * FROM orders WHERE reference = ?")
    .get(reference.toUpperCase()) as OrderRow | undefined;
  if (!row) return null;

  let demoCode: string | null = null;

  if (sync && row.tracking_id && row.provider_mode === "mock") {
    demoCode = syncMockOrder(row.id);
    row = db
      .prepare("SELECT * FROM orders WHERE id = ?")
      .get(row.id) as OrderRow | undefined;
  } else if (
    sync &&
    row.tracking_id &&
    row.provider_mode !== "mock" &&
    !TERMINAL_STATUSES.has(row.provider_status ?? "") &&
    row.status !== "dispatch_failed"
  ) {
    const lastSynced = row.last_synced_at
      ? Date.parse(row.last_synced_at)
      : 0;
    if (Date.now() - lastSynced > 30_000) {
      try {
        const trip = await getTrip(row.tracking_id);
        applyLiveTrip(row, trip);
        row = db
          .prepare("SELECT * FROM orders WHERE id = ?")
          .get(row.id) as OrderRow | undefined;
      } catch {
        // Keep serving what we already know. Webhooks remain the source of truth.
      }
    }
  }

  if (!row) return null;
  return mapOrder(row, demoCode);
}

function applyLiveTrip(
  row: OrderRow,
  trip: Awaited<ReturnType<typeof getTrip>>,
): void {
  const db = getDb();
  const nextStatus = orderStatusFromProvider(trip.status);
  const statusChanged = row.provider_status !== trip.status || row.status !== nextStatus;

  db.prepare(`
    UPDATE orders
    SET provider_status = ?, status = ?, driver_json = ?,
        delivery_status = COALESCE(?, delivery_status),
        delivery_code_status = COALESCE(?, delivery_code_status),
        tracking_url = COALESCE(?, tracking_url),
        last_synced_at = ?, updated_at = ?
    WHERE id = ?
  `).run(
    trip.status,
    nextStatus,
    trip.driver ? JSON.stringify(trip.driver) : null,
    trip.deliveryStatus,
    trip.deliveryCodeStatus,
    trip.recipientTrackingUrl,
    nowIso(),
    nowIso(),
    row.id,
  );

  insertEvent(row.id, trip.status, statusLabel(trip.status), "safeboda");

  if (statusChanged) {
    db.prepare("UPDATE orders SET last_synced_at = ? WHERE id = ?").run(
      nowIso(),
      row.id,
    );
  }
}

export type EventWebhookPayload = {
  trackingId: string;
  status: string;
  driver: Driver | null;
  send?: unknown;
  timestamp: string;
};

export function handleEventWebhook(payload: EventWebhookPayload): void {
  const db = getDb();

  // Final statuses happen once per trip. Ignore a repeat whatever its timestamp.
  if (TERMINAL_STATUSES.has(payload.status)) {
    const previousFinal = db
      .prepare(
        "SELECT 1 FROM provider_events WHERE tracking_id = ? AND status = ? LIMIT 1",
      )
      .get(payload.trackingId, payload.status);
    if (previousFinal) return;
  }

  const inserted = db
    .prepare(`
      INSERT OR IGNORE INTO provider_events
        (tracking_id, status, event_timestamp, payload, created_at)
      VALUES (?, ?, ?, ?, ?)
    `)
    .run(
      payload.trackingId,
      payload.status,
      payload.timestamp,
      JSON.stringify(payload),
      nowIso(),
    );

  if (inserted.changes === 0) return;

  const row = db
    .prepare("SELECT * FROM orders WHERE tracking_id = ?")
    .get(payload.trackingId) as OrderRow | undefined;
  if (!row) return;

  // Already finished: don't let a late callback reopen the order.
  if (TERMINAL_STATUSES.has(row.provider_status ?? "")) return;

  // Webhooks can arrive out of order. Never move the visible status backwards.
  const nextRank = providerRank(payload.status);
  const currentRank = providerRank(row.provider_status);
  if (
    !TERMINAL_STATUSES.has(payload.status) &&
    nextRank >= 0 &&
    currentRank >= 0 &&
    nextRank < currentRank
  ) {
    return;
  }

  const sendEntry = Array.isArray(payload.send) ? payload.send[0] : payload.send;
  const deliveryStatus =
    sendEntry &&
    typeof sendEntry === "object" &&
    "deliveryStatus" in sendEntry &&
    (sendEntry as { deliveryStatus?: string }).deliveryStatus === "delivered"
      ? "delivered"
      : row.delivery_status;

  db.prepare(`
    UPDATE orders
    SET provider_status = ?, status = ?, driver_json = ?,
        delivery_status = COALESCE(?, delivery_status), updated_at = ?
    WHERE id = ?
  `).run(
    payload.status,
    orderStatusFromProvider(payload.status),
    payload.driver ? JSON.stringify(payload.driver) : null,
    deliveryStatus,
    nowIso(),
    row.id,
  );

  insertEvent(
    row.id,
    payload.status,
    statusLabel(payload.status),
    "safeboda",
    payload.timestamp,
  );
}

export function handleTrackingWebhook(payload: {
  trackingId: string;
  location: { lat: number; lng: number };
  timestamp: string;
}): void {
  const lat = Number(payload.location?.lat);
  const lng = Number(payload.location?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

  getDb()
    .prepare(`
      UPDATE orders
      SET last_lat = ?, last_lng = ?, updated_at = ?
      WHERE tracking_id = ?
        AND (updated_at IS NULL OR updated_at <= ?)
    `)
    .run(lat, lng, nowIso(), payload.trackingId, payload.timestamp);
}

export function getOrderTrackingId(reference: string): string | null {
  const row = getDb()
    .prepare("SELECT tracking_id FROM orders WHERE reference = ?")
    .get(reference.toUpperCase()) as { tracking_id: string | null } | undefined;
  return row?.tracking_id ?? null;
}

export function currentProviderMode(): ProviderMode {
  return providerMode();
}
