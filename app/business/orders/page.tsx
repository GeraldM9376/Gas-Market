export const instant = false;

import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";
import OrdersManager from "./orders-manager";

export default async function BusinessOrdersPage() {
  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  const [{ data: orders, error: ordersError }, { data: riders, error: ridersError }] =
    await Promise.all([
      supabase
        .from("orders")
        .select(`
          id,
          order_number,
          customer_name,
          customer_phone,
          delivery_address,
          delivery_instructions,
          status,
          payment_method,
          payment_status,
          subtotal,
          total,
          created_at,
          order_items (
            id,
            product_name,
            quantity,
            unit_price,
            line_total
          )
        `)
        .eq("business_id", business.businessId)
        .order("created_at", { ascending: false }),

      supabase
        .from("riders")
        .select("id, full_name, phone")
        .eq("business_id", business.businessId)
        .eq("is_available", true)
        .order("full_name", { ascending: true }),
    ]);

  if (ordersError) {
    throw new Error(`Unable to load business orders: ${ordersError.message}`);
  }

  if (ridersError) {
    throw new Error(`Unable to load available riders: ${ridersError.message}`);
  }

  return (
    <OrdersManager
      orders={orders ?? []}
      availableRiders={riders ?? []}
    />
  );
}