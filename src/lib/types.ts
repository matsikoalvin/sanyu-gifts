export type OrderStatus =
  | "pending"
  | "dispatching"
  | "in_transit"
  | "delivered"
  | "cancelled"
  | "failed"
  | "dispatch_failed";

export type PaymentMethod = "demo" | "cod";
export type PaymentStatus = "paid" | "pending";
export type ProviderMode = "mock" | "staging" | "live";

export type Driver = {
  name: string;
  phoneNumber: string;
  vehicle?: { type?: string; sbNumber?: string };
};

export type OrderItemLine = {
  id: string;
  name: string;
  price: number;
  qty: number;
  points: number;
  emoji: string;
  image: string;
};

export type OrderEvent = {
  status: string;
  label: string;
  source: "system" | "safeboda" | "rider";
  createdAt: string;
};

export type Order = {
  id: string;
  reference: string;
  status: OrderStatus;
  providerStatus: string | null;
  providerMode: ProviderMode;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;

  subtotal: number;
  deliveryFee: number;
  wrapFee: number;
  total: number;

  basketBaseId: string;
  basketName: string;
  basketCapacity: number;

  note: string;
  giftWrap: boolean;

  senderName: string;
  senderPhone: string;
  recipientName: string;
  recipientPhone: string;
  recipientEmail: string | null;

  areaName: string;
  landmark: string;
  address: string;
  lat: number;
  lng: number;

  trackingId: string | null;
  trackingUrl: string | null;
  driver: Driver | null;
  deliveryStatus: "undelivered" | "delivered" | null;
  deliveryCodeStatus: string | null;
  lastLat: number | null;
  lastLng: number | null;
  dispatchError: string | null;

  createdAt: string;
  dispatchedAt: string | null;
  updatedAt: string;

  /** Only populated for the local mock provider so the demo can show a code. */
  demoDeliveryCode: string | null;

  items: OrderItemLine[];
  events: OrderEvent[];
};

export type DeliveryQuote = {
  trackingId: string;
  amount: number;
  currency: "UGX";
  distanceMeters: number;
  durationSeconds: number;
  expiresAt: string;
  address: string;
  areaId: string;
  landmark: string;
  providerMode: ProviderMode;
};

export type CreateOrderResponse = {
  reference: string;
  order: Order;
};

export type ApiError = {
  error: string;
  fieldErrors?: Record<string, string[]>;
  details?: string;
};
