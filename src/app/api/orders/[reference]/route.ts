import { connection } from "next/server";
import { getOrderByReference } from "@/lib/orders";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  await connection();
  const { reference } = await params;
  const order = await getOrderByReference(reference, true);

  if (!order) {
    return Response.json({ error: "Order not found." }, { status: 404 });
  }

  return Response.json(
    { order },
    { headers: { "Cache-Control": "no-store" } },
  );
}
