export const instant = false;

import { notFound, redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard-shell";
import { createClient } from "@/lib/supabase/server";
import RiderDeliveryDetailClient from "./delivery-detail-client";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function RiderDeliveryDetailPage({ params }: Props) {
  const { id } = await params;

  if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) {
    notFound();
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) redirect("/login");

  const { data: rider, error: riderError } = await supabase
    .from("riders")
    .select("id, full_name, business_id")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (riderError) {
    throw new Error("Could not load your rider account.");
  }

  if (!rider) {
    redirect("/rider/dashboard");
  }

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select(
      "id, order_number, status, customer_name, customer_phone, customer_address, customer_latitude, customer_longitude, payment_method, payment_status, subtotal, total, created_at, delivered_at"
    )
    .eq("id", id)
    .eq("rider_id", rider.id)
    .maybeSingle();

  if (orderError) {
    throw new Error("Could not load this delivery.");
  }

  if (!order) notFound();

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("id, product_name, quantity, unit_price, line_total")
    .eq("order_id", order.id);

  if (itemsError) {
    throw new Error("Could not load the order items.");
  }

  return (
    <DashboardShell
      role="rider"
      title={`Order #${order.order_number}`}
      description="Manage collection, delivery progress and customer handover."
    >
      <RiderDeliveryDetailClient
        order={{
          ...order,
          total: Number(order.total),
          subtotal: Number(order.subtotal),
          items: (items ?? []).map((item) => ({
            id: item.id,
            product_name: item.product_name,
            quantity: item.quantity,
            unit_price: Number(item.unit_price),
            line_total: Number(item.line_total),
          })),
        }}
      />
    </DashboardShell>
  );
}