import type { OrderStatus } from "@/lib/types";

export const STATUS_LABELS: Record<string, string> = {
  TRIP_REQUEST_RECEIVED: "Delivery request received",
  TRIP_REQUEST_SCHEDULED: "Delivery scheduled",
  TRIP_REQUESTED: "Looking for a nearby rider",
  DRIVER_ACCEPTED: "Rider assigned",
  DRIVER_ARRIVED_AT_PICKUP: "Rider at the studio",
  TRIP_STARTED: "Basket picked up",
  TRIP_ENDED: "Delivered",
  TRIP_CANCELLED: "Delivery cancelled",
  TRIP_REQUEST_UNMATCHED: "No rider found",
  TRIP_FAILED: "Delivery failed",
  TRIP_ABORTED: "Delivery stopped",
};

export const TERMINAL_STATUSES = new Set([
  "TRIP_ENDED",
  "TRIP_CANCELLED",
  "TRIP_REQUEST_UNMATCHED",
  "TRIP_FAILED",
  "TRIP_ABORTED",
]);

export const PROVIDER_STATUS_RANK: Record<string, number> = {
  TRIP_REQUEST_RECEIVED: 0,
  TRIP_REQUEST_SCHEDULED: 0,
  TRIP_REQUESTED: 1,
  DRIVER_ACCEPTED: 2,
  DRIVER_ARRIVED_AT_PICKUP: 3,
  TRIP_STARTED: 4,
  TRIP_ENDED: 5,
};

export function providerRank(status: string | null): number {
  if (!status) return -1;
  return PROVIDER_STATUS_RANK[status] ?? -1;
}

export function statusLabel(status: string | null | undefined): string {
  if (!status) return "Preparing your basket";
  return STATUS_LABELS[status] ?? status.replaceAll("_", " ").toLowerCase();
}

export function orderStatusFromProvider(status: string): OrderStatus {
  if (status === "TRIP_ENDED") return "delivered";
  if (status === "TRIP_CANCELLED") return "cancelled";
  if (
    status === "TRIP_FAILED" ||
    status === "TRIP_REQUEST_UNMATCHED" ||
    status === "TRIP_ABORTED"
  ) {
    return "failed";
  }
  if (status === "TRIP_STARTED") return "in_transit";
  return "dispatching";
}

export function isProblemOrder(status: OrderStatus): boolean {
  return (
    status === "cancelled" ||
    status === "failed" ||
    status === "dispatch_failed"
  );
}
