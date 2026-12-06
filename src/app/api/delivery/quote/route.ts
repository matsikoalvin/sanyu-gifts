import { buildDestination } from "@/lib/delivery";
import { saveQuote } from "@/lib/quotes";
import {
  estimateDelivery,
  friendlyDeliveryError,
  SafeBodaError,
} from "@/lib/safeboda";
import { quoteRequestSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = quoteRequestSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      {
        error: "Check the delivery details and try again.",
        fieldErrors: fieldErrors(parsed.error),
      },
      { status: 422 },
    );
  }

  const destination = buildDestination(
    parsed.data.areaId,
    parsed.data.landmark,
  );
  if (!destination) {
    return Response.json(
      { error: "Choose a Kampala area we can deliver to." },
      { status: 422 },
    );
  }

  try {
    const estimate = await estimateDelivery({
      lat: destination.lat,
      lng: destination.lng,
      address: destination.address,
    });

    const quote = saveQuote({
      estimate,
      areaId: destination.area.id,
      areaName: destination.area.name,
      landmark: parsed.data.landmark,
      address: destination.address,
      lat: destination.lat,
      lng: destination.lng,
    });

    return Response.json(
      {
        quote: {
          trackingId: quote.tracking_id,
          amount: quote.amount,
          currency: quote.currency,
          distanceMeters: quote.distance_meters,
          durationSeconds: quote.duration_seconds,
          expiresAt: quote.expires_at,
          address: quote.address,
          areaId: quote.area_id,
          landmark: quote.landmark,
          providerMode: quote.provider_mode,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const status =
      error instanceof SafeBodaError && error.status >= 400 && error.status < 500
        ? 400
        : 502;
    return Response.json(
      {
        error: friendlyDeliveryError(error),
        code: error instanceof SafeBodaError ? error.code : "DELIVERY_ERROR",
      },
      { status },
    );
  }
}
