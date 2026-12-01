"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function setRiderAvailability(available: boolean) {
  const supabase = await createClient();

  const { error } = await supabase.rpc("set_rider_availability", {
    requested_availability: available,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/rider/dashboard");
  revalidatePath("/rider/deliveries");

  return {
    success: true,
    message: available
      ? "You are now available for deliveries."
      : "You are now unavailable for new deliveries.",
  };
}