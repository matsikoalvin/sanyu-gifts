import { createOrder, OrderError } from "@/lib/orders";
import { friendlyDeliveryError, SafeBodaError } from "@/lib/safeboda";
import { createOrderSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = createOrderSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      {
        error: "Some details need another look.",
        fieldErrors: fieldErrors(parsed.error),
      },
      { status: 422 },
    );
  }

  try {
    const order = await createOrder(parsed.data);
    return Response.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderError) {
      return Response.json(
        { error: error.message, code: error.code, fieldErrors: error.fieldErrors },
        { status: error.status },
      );
    }
    if (error instanceof SafeBodaError) {
      return Response.json(
        {
          error: friendlyDeliveryError(error),
          code: error.code,
        },
        { status: 502 },
      );
    }

    console.error("Order creation failed", error);
    return Response.json(
      {
        error:
          "Something went wrong while placing your order. Nothing was charged — please try again.",
      },
      { status: 500 },
    );
  }
}
