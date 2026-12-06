import { randomUUID } from "node:crypto";
import { OFFICE } from "@/lib/catalog";
import type { Driver, ProviderMode } from "@/lib/types";
import { haversineMeters } from "@/lib/utils";

const STAGING_BASE = "https://staging-bora.safeboda.com";
const PRODUCTION_BASE = "https://prod-bora.safeboda.com";
const ESTIMATE_TTL_MS = 20 * 60 * 1000;

export function providerMode(): ProviderMode {
  const raw = (process.env.SAFEBODA_MODE ?? "mock").toLowerCase();
  if (raw === "live" || raw === "production" || raw === "prod") return "live";
  if (raw === "staging" || raw === "sandbox") return "staging";
  return "mock";
}

export function isMockDelivery(): boolean {
  return providerMode() === "mock";
}

export class SafeBodaError extends Error {
  code: string;
  status: number;
  details?: { field: string; message: string }[];
  originalTrackingId?: string;

  constructor(
    code: string,
    message: string,
    status = 500,
    details?: { field: string; message: string }[],
    originalTrackingId?: string,
  ) {
    super(message);
    this.name = "SafeBodaError";
    this.code = code;
    this.status = status;
    this.details = details;
    this.originalTrackingId = originalTrackingId;
  }
}

export function friendlyDeliveryError(error: unknown): string {
  if (!(error instanceof SafeBodaError)) {
    return "We couldn't arrange the delivery just now. Please try again.";
  }
  switch (error.code) {
    case "NOT_CONFIGURED":
      return "Delivery credentials are not configured on this environment.";
    case "OUTSIDE_SERVICE_AREA":
      return "That area is outside SafeBoda's service area. Try a nearer landmark.";
    case "INSUFFICIENT_FUNDS":
      return "Our SafeBoda delivery wallet needs a top-up. Please contact us to finish this order.";
    case "NETWORK_TIMEOUT":
    case "NETWORK_ERROR":
      return "We couldn't reach SafeBoda. Check your connection and try again.";
    case "TOO_MANY_REQUESTS":
      return "SafeBoda is receiving a lot of requests. Please try again in a minute.";
    case "INVALID_PARAMETERS":
      return "Some delivery details need another look. Check the recipient's phone and landmark.";
    default:
      return error.message || "We couldn't arrange the delivery just now.";
  }
}

type TokenCache = {
  mode: ProviderMode;
  token: string;
  expiresAt: number;
};

const globalWithToken = globalThis as typeof globalThis & {
  __safebodaToken?: TokenCache;
};

function credentials(): { key: string; secret: string } {
  const key = process.env.SAFEBODA_KEY;
  const secret = process.env.SAFEBODA_SECRET;
  if (!key || !secret) {
    throw new SafeBodaError(
      "NOT_CONFIGURED",
      "SafeBoda API key and secret are not configured.",
      500,
    );
  }
  return { key, secret };
}

function apiBase(mode: ProviderMode): string {
  if (process.env.SAFEBODA_BASE_URL) return process.env.SAFEBODA_BASE_URL;
  if (mode === "live") return PRODUCTION_BASE;
  return STAGING_BASE;
}

async function getToken(mode: ProviderMode): Promise<string> {
  const cached = globalWithToken.__safebodaToken;
  if (
    cached &&
    cached.mode === mode &&
    cached.expiresAt - 60_000 > Date.now()
  ) {
    return cached.token;
  }

  const { key, secret } = credentials();
  let response: Response;
  try {
    response = await fetch(`${apiBase(mode)}/v1/auth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, secret }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new SafeBodaError(
      "NETWORK_ERROR",
      "Could not reach SafeBoda to authenticate.",
      502,
    );
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | { code?: string; message?: string }
      | null;
    throw new SafeBodaError(
      body?.code ?? "AUTH_FAILED",
      body?.message ?? "SafeBoda authentication failed.",
      response.status,
    );
  }

  const data = (await response.json()) as {
    accessToken: string;
    expiresAt: string;
  };

  globalWithToken.__safebodaToken = {
    mode,
    token: data.accessToken,
    expiresAt: new Date(data.expiresAt).getTime(),
  };

  return data.accessToken;
}

async function apiFetch<T>(
  mode: ProviderMode,
  path: string,
  init: RequestInit = {},
  retryOnExpiry = true,
): Promise<T> {
  const token = await getToken(mode);
  let response: Response;
  try {
    response = await fetch(`${apiBase(mode)}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(init.headers ?? {}),
      },
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new SafeBodaError(
        "NETWORK_TIMEOUT",
        "SafeBoda took too long to respond.",
        504,
      );
    }
    throw new SafeBodaError(
      "NETWORK_ERROR",
      "Could not reach SafeBoda.",
      502,
    );
  }

  if (response.status === 401 && retryOnExpiry) {
    const body = (await response.clone().json().catch(() => null)) as
      | { code?: string }
      | null;
    if (body?.code === "EXPIRED_TOKEN") {
      delete globalWithToken.__safebodaToken;
      return apiFetch<T>(mode, path, init, false);
    }
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as
      | {
          code?: string;
          message?: string;
          details?: { field: string; message: string }[];
          originalTrackingId?: string;
        }
      | null;
    throw new SafeBodaError(
      body?.code ?? "SAFEBODA_ERROR",
      body?.message ?? `SafeBoda returned ${response.status}.`,
      response.status,
      body?.details,
      body?.originalTrackingId,
    );
  }

  return (await response.json()) as T;
}

export type ProviderEstimate = {
  trackingId: string;
  amount: number;
  currency: "UGX";
  distanceMeters: number;
  durationSeconds: number;
  expiresAt: string;
  providerMode: ProviderMode;
};

export type Destination = {
  lat: number;
  lng: number;
  address: string;
};

export async function estimateDelivery(
  destination: Destination,
): Promise<ProviderEstimate> {
  const mode = providerMode();
  if (mode === "mock") return mockEstimate(destination);

  const data = await apiFetch<{
    trackingId: string;
    amount: number;
    currency: string;
    distanceInMeters: number;
    durationInSeconds: number;
    expiresAt: string;
  }>(mode, "/v1/estimates", {
    method: "POST",
    headers: { "Idempotency-Key": randomUUID() },
    body: JSON.stringify({
      origin: {
        lat: OFFICE.lat,
        lng: OFFICE.lng,
        address: OFFICE.address,
      },
      destination,
      city: process.env.SAFEBODA_CITY ?? "KLA",
      serviceType: "send",
      vehicleType: "bike",
      paymentType: "wallet",
      rideTier: "standard",
    }),
  });

  return {
    trackingId: data.trackingId,
    amount: Math.round(data.amount),
    currency: "UGX",
    distanceMeters: Math.round(data.distanceInMeters),
    durationSeconds: Math.round(data.durationInSeconds),
    expiresAt: data.expiresAt,
    providerMode: mode,
  };
}

export type BookDeliveryInput = {
  trackingId: string;
  orderReference: string;
  idempotencyKey: string;
  customer: { name: string; phone: string };
  recipient: {
    name: string;
    phone: string;
    email?: string | null;
  };
  requestDeliveryCode: boolean;
};

export type BookedTrip = {
  trackingId: string;
  status: string;
  providerMode: ProviderMode;
};

export function webhookBaseUrl(): string | null {
  const appUrl =
    process.env.APP_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";
  const secret = process.env.SAFEBODA_WEBHOOK_SECRET;
  if (!appUrl.startsWith("https://") || !secret) return null;
  return `${appUrl.replace(/\/$/, "")}/api/webhooks/safeboda/${encodeURIComponent(secret)}`;
}

export async function bookDelivery(
  input: BookDeliveryInput,
): Promise<BookedTrip> {
  const mode = providerMode();
  if (mode === "mock") {
    return {
      trackingId: input.trackingId,
      status: "TRIP_REQUEST_RECEIVED",
      providerMode: mode,
    };
  }

  const webhookUrl = webhookBaseUrl();
  const payload = {
    trackingId: input.trackingId,
    customerDetails: {
      name: input.customer.name,
      phoneNumber: input.customer.phone,
    },
    sendDetails: {
      orderId: input.orderReference,
      description: `Sanyu gift basket · ${input.orderReference}`,
      recipientName: input.recipient.name,
      recipientPhoneNumber: input.recipient.phone,
      ...(input.recipient.email
        ? { recipientEmail: input.recipient.email }
        : {}),
      senderName: OFFICE.name,
      senderPhoneNumber: OFFICE.phone.replace(/\s/g, ""),
      pickupInfo: "Ask for the Sanyu Gifts basket at reception.",
      deliveryInfo: "Gift basket — please handle with care.",
      ...(input.requestDeliveryCode
        ? { deliveryConfirmation: "code" as const }
        : {}),
    },
    ...(webhookUrl
      ? {
          eventWebhookUrl: `${webhookUrl}/event`,
          trackingWebhookUrl: `${webhookUrl}/tracking`,
        }
      : {}),
  };

  try {
    const data = await apiFetch<{ trackingId: string; status: string }>(
      mode,
      "/v1/trips",
      {
        method: "POST",
        headers: { "Idempotency-Key": input.idempotencyKey },
        body: JSON.stringify(payload),
      },
    );
    return {
      trackingId: data.trackingId,
      status: data.status,
      providerMode: mode,
    };
  } catch (error) {
    if (
      error instanceof SafeBodaError &&
      error.code === "DUPLICATE_REQUEST" &&
      error.originalTrackingId
    ) {
      return {
        trackingId: error.originalTrackingId,
        status: "TRIP_REQUEST_RECEIVED",
        providerMode: mode,
      };
    }
    throw error;
  }
}

export type ProviderTrip = {
  trackingId: string;
  status: string;
  driver: Driver | null;
  trackingPageUrl: string | null;
  deliveryStatus: "undelivered" | "delivered" | null;
  deliveryCodeStatus: string | null;
  recipientTrackingUrl: string | null;
  lastLat: number | null;
  lastLng: number | null;
};

type RawTrip = {
  trackingId: string;
  status: string;
  trackingPageUrl?: string;
  driver: Driver | null;
  send?:
    | {
        deliveryStatus?: "undelivered" | "delivered";
        deliveryCodeStatus?: string;
        recipientTrackingUrl?: string;
      }
    | {
        deliveryStatus?: "undelivered" | "delivered";
        deliveryCodeStatus?: string;
        recipientTrackingUrl?: string;
      }[];
};

export async function getTrip(trackingId: string): Promise<ProviderTrip> {
  const mode = providerMode();
  if (mode === "mock") {
    throw new SafeBodaError(
      "MOCK_TRIP",
      "Mock trips are generated locally.",
      400,
    );
  }

  const data = await apiFetch<RawTrip>(
    mode,
    `/v1/trips/${encodeURIComponent(trackingId)}`,
  );
  const send = Array.isArray(data.send) ? data.send[0] : data.send;

  return {
    trackingId: data.trackingId,
    status: data.status,
    driver: data.driver ?? null,
    trackingPageUrl: data.trackingPageUrl ?? null,
    deliveryStatus: send?.deliveryStatus ?? null,
    deliveryCodeStatus: send?.deliveryCodeStatus ?? null,
    recipientTrackingUrl: send?.recipientTrackingUrl ?? null,
    lastLat: null,
    lastLng: null,
  };
}

function roundTo(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function mockEstimate(destination: Destination): ProviderEstimate {
  const straight = haversineMeters(OFFICE, destination);
  const distanceMeters = Math.max(900, Math.round(straight * 1.38));
  const amount = roundTo(6000 + (distanceMeters / 1000) * 1100, 500);
  const durationSeconds = Math.round(
    (distanceMeters / 1000 / 22) * 3600 + 6 * 60,
  );
  return {
    trackingId: `mock_${randomUUID()}`,
    amount,
    currency: "UGX",
    distanceMeters,
    durationSeconds,
    expiresAt: new Date(Date.now() + ESTIMATE_TTL_MS).toISOString(),
    providerMode: "mock",
  };
}

export type MockTripSnapshot = {
  status: string;
  driver: Driver | null;
  deliveryStatus: "undelivered" | "delivered" | null;
  deliveryCodeStatus: string | null;
  deliveryCode: string | null;
  trackingUrl: null;
  lastLat: number | null;
  lastLng: number | null;
};

const MOCK_STAGES: { at: number; status: string }[] = [
  { at: 0, status: "TRIP_REQUEST_RECEIVED" },
  { at: 6, status: "TRIP_REQUESTED" },
  { at: 18, status: "DRIVER_ACCEPTED" },
  { at: 38, status: "DRIVER_ARRIVED_AT_PICKUP" },
  { at: 55, status: "TRIP_STARTED" },
  { at: 150, status: "TRIP_ENDED" },
];

export function mockTripSnapshot(
  dispatchedAt: string,
  destination: Destination,
  now = Date.now(),
): MockTripSnapshot {
  const elapsed = Math.max(0, (now - new Date(dispatchedAt).getTime()) / 1000);
  let status = MOCK_STAGES[0].status;
  for (const stage of MOCK_STAGES) {
    if (elapsed >= stage.at) status = stage.status;
  }

  const assigned = elapsed >= 18;
  const delivered = status === "TRIP_ENDED";
  const started = elapsed >= 55;

  let lastLat: number | null = null;
  let lastLng: number | null = null;
  if (assigned) {
    if (!started) {
      lastLat = OFFICE.lat + 0.0012;
      lastLng = OFFICE.lng + 0.0008;
    } else {
      const progress = Math.min(1, Math.max(0, (elapsed - 55) / (150 - 55)));
      lastLat = OFFICE.lat + (destination.lat - OFFICE.lat) * progress;
      lastLng = OFFICE.lng + (destination.lng - OFFICE.lng) * progress;
    }
  }

  return {
    status,
    driver: assigned
      ? {
          name: "Test Rider",
          phoneNumber: "+256700000000",
          vehicle: { type: "bike", sbNumber: "SB001" },
        }
      : null,
    deliveryStatus: delivered ? "delivered" : started ? "undelivered" : null,
    deliveryCodeStatus: delivered
      ? "confirmed"
      : started
        ? "ready"
        : assigned
          ? "pending"
          : null,
    deliveryCode: started && !delivered ? "417" : null,
    trackingUrl: null,
    lastLat,
    lastLng,
  };
}
