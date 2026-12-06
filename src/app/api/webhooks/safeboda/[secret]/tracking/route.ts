import { handleTrackingWebhook } from "@/lib/orders";

type TrackingEnvelope = {
  eventType?: string;
  payload?: {
    trackingId?: string;
    location?: { lat?: number; lng?: number };
    timestamp?: string;
  };
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ secret: string }> },
) {
  const { secret } = await params;
  const expected = process.env.SAFEBODA_WEBHOOK_SECRET;
  if (!expected || secret !== expected) {
    return new Response("Not found", { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as
    | TrackingEnvelope
    | null;
  const payload = body?.payload;
  if (
    !payload ||
    typeof payload.trackingId !== "string" ||
    typeof payload.timestamp !== "string" ||
    typeof payload.location?.lat !== "number" ||
    typeof payload.location?.lng !== "number"
  ) {
    return Response.json({ error: "Invalid tracking payload." }, { status: 400 });
  }

  handleTrackingWebhook({
    trackingId: payload.trackingId,
    location: { lat: payload.location.lat, lng: payload.location.lng },
    timestamp: payload.timestamp,
  });

  return Response.json({ received: true });
}
