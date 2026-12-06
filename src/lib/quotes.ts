import { getDb, type QuoteRow } from "@/lib/db";
import type { ProviderEstimate } from "@/lib/safeboda";

export type QuoteRecord = QuoteRow;

export function saveQuote(input: {
  estimate: ProviderEstimate;
  areaId: string;
  areaName: string;
  landmark: string;
  address: string;
  lat: number;
  lng: number;
}): QuoteRecord {
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare("DELETE FROM quotes WHERE expires_at < ?").run(now);

  const record: QuoteRecord = {
    tracking_id: input.estimate.trackingId,
    amount: input.estimate.amount,
    currency: input.estimate.currency,
    distance_meters: input.estimate.distanceMeters,
    duration_seconds: input.estimate.durationSeconds,
    expires_at: input.estimate.expiresAt,
    address: input.address,
    area_id: input.areaId,
    area_name: input.areaName,
    landmark: input.landmark,
    lat: input.lat,
    lng: input.lng,
    provider_mode: input.estimate.providerMode,
    created_at: now,
  };

  db.prepare(`
    INSERT INTO quotes (
      tracking_id, amount, currency, distance_meters, duration_seconds, expires_at,
      address, area_id, area_name, landmark, lat, lng, provider_mode, created_at
    ) VALUES (
      @tracking_id, @amount, @currency, @distance_meters, @duration_seconds, @expires_at,
      @address, @area_id, @area_name, @landmark, @lat, @lng, @provider_mode, @created_at
    )
  `).run(record);

  return record;
}

export function getQuote(trackingId: string): QuoteRecord | null {
  const row = getDb()
    .prepare("SELECT * FROM quotes WHERE tracking_id = ?")
    .get(trackingId) as QuoteRecord | undefined;
  return row ?? null;
}

export function deleteQuote(trackingId: string): void {
  getDb().prepare("DELETE FROM quotes WHERE tracking_id = ?").run(trackingId);
}
