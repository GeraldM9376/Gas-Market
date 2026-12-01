export const instant = false;

import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";
import RiderManager from "./rider-manager";

export default async function BusinessRidersPage() {
  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: riderData, error: riderError } = await supabase
    .from("riders")
    .select(
      "id, full_name, phone, vehicle_type, vehicle_registration, is_available, created_at"
    )
    .eq("business_id", business.businessId)
    .order("created_at", { ascending: false });

  if (riderError) {
    throw new Error(`Unable to load riders: ${riderError.message}`);
  }

  const riders = riderData ?? [];
  const riderIds = riders.map((rider) => rider.id);

  let activeCounts = new Map<string, number>();

  if (riderIds.length > 0) {
    const { data: activeOrders, error: ordersError } = await supabase
      .from("orders")
      .select("rider_id")
      .eq("business_id", business.businessId)
      .in("rider_id", riderIds)
      .in("status", ["rider_assigned", "picked_up", "on_the_way", "arriving"]);

    if (ordersError) {
      throw new Error(`Unable to load rider deliveries: ${ordersError.message}`);
    }

    activeCounts = new Map<string, number>();

    for (const order of activeOrders ?? []) {
      if (order.rider_id) {
        activeCounts.set(
          order.rider_id,
          (activeCounts.get(order.rider_id) ?? 0) + 1
        );
      }
    }
  }

  const mappedRiders = riders.map((rider) => ({
    ...rider,
    activeDeliveries: activeCounts.get(rider.id) ?? 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Rider management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Register delivery riders and manage their availability.
        </p>
      </div>
      <RiderManager riders={mappedRiders} />
    </div>
  );
}