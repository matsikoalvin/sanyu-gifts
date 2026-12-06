import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { OrderTracker } from "@/components/orders/order-tracker";
import { getOrderByReference } from "@/lib/orders";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ reference: string }>;
}): Promise<Metadata> {
  const { reference } = await params;
  return {
    title: `Order ${reference.toUpperCase()}`,
    description: "Follow your Sanyu gift basket from our studio to the door.",
  };
}

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  await connection();
  const [{ reference }, query] = await Promise.all([params, searchParams]);
  const order = await getOrderByReference(reference, true);

  if (!order) notFound();

  return <OrderTracker initialOrder={order} isNew={query.new === "1"} />;
}
