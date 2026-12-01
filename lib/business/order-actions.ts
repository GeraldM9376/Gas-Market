"use server";

import { revalidatePath } from "next/cache";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";

type OrderDecision = "accepted" | "declined";

async function decideBusinessOrder(
  orderId: string,
  decision: OrderDecision
) {
  if (!orderId || typeof orderId !== "string") {
    return { success: false, message: "Invalid order." };
  }

  await requireActiveBusinessContext();
  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .update({ status: decision })
    .eq("id", orderId)
    .eq("business_id", business.businessId)
    .eq("status", "received")
    .select("id, status")
    .maybeSingle();

  if (error) {
    return {
      success: false,
      message: `Unable to update order: ${error.message}`,
    };
  }

  if (!data) {
    return {
      success: false,
      message: "This order has already been processed or is unavailable.",
    };
  }

  revalidatePath("/business/orders");
  revalidatePath("/business/dashboard");

  return {
    success: true,
    message: decision === "accepted"
      ? "Order accepted successfully."
      : "Order declined successfully.",
  };
}

export async function acceptBusinessOrder(orderId: string) {
  return decideBusinessOrder(orderId, "accepted");
}

export async function declineBusinessOrder(orderId: string) {
  return decideBusinessOrder(orderId, "declined");
}

export async function assignBusinessOrderRider(
  orderId: string,
  riderId: string
) {
  if (!orderId || !riderId) {
    return { success: false, message: "Select an order and rider." };
  }

  await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("assign_order_rider", {
    target_order_id: orderId,
    target_rider_id: riderId,
  });

  if (error) {
    return {
      success: false,
      message: `Unable to assign rider: ${error.message}`,
    };
  }

  const riderName =
    data && typeof data === "object" && "rider_name" in data
      ? String(data.rider_name)
      : "Rider";

  revalidatePath("/business/orders");
  revalidatePath("/business/riders");
  revalidatePath("/business/dashboard");

  return {
    success: true,
    message: `${riderName} has been assigned successfully.`,
  };
}