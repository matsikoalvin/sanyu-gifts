import { handleEventWebhook } from "@/lib/orders";
import type { Driver } from "@/lib/types";

type EventEnvelope = {
  eventType?: string;
  payload?: {
    trackingId?: string;
    status?: string;
    driver?: Driver | null;
    send?: unknown;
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

  const body = (await request.json().catch(() => null)) as EventEnvelope | null;
  const payload = body?.payload;
  if (
    !payload ||
    typeof payload.trackingId !== "string" ||
    typeof payload.status !== "string" ||
    typeof payload.timestamp !== "string"
  ) {
    return Response.json({ error: "Invalid webhook payload." }, { status: 400 });
  }

  handleEventWebhook({
    trackingId: payload.trackingId,
    status: payload.status,
    driver: payload.driver ?? null,
    send: payload.send,
    timestamp: payload.timestamp,
  });

  return Response.json({ received: true });
}
