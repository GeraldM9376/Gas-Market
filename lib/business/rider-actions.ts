"use server";

import { revalidatePath } from "next/cache";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";

export async function addBusinessRider(input: {
  fullName: string;
  phone: string;
  vehicleType: string;
  vehicleRegistration: string;
}) {
  const fullName = input.fullName?.trim();
  const phone = input.phone?.trim();
  const vehicleType = input.vehicleType?.trim() || null;
  const vehicleRegistration = input.vehicleRegistration?.trim() || null;

  if (!fullName || !phone) {
    return { success: false, message: "Rider name and phone are required." };
  }

  if (fullName.length > 100 || phone.length > 25) {
    return { success: false, message: "Please check the name and phone length." };
  }

  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { error } = await supabase.from("riders").insert({
    business_id: business.businessId,
    full_name: fullName,
    phone,
    vehicle_type: vehicleType,
    vehicle_registration: vehicleRegistration,
    is_available: true,
  });

  if (error) {
    return { success: false, message: `Could not add rider: ${error.message}` };
  }

  revalidatePath("/business/riders");
  revalidatePath("/business/dashboard");

  return { success: true, message: "Rider added successfully." };
}

export async function setBusinessRiderAvailability(
  riderId: string,
  isAvailable: boolean
) {
  if (!riderId || typeof isAvailable !== "boolean") {
    return { success: false, message: "Invalid rider update." };
  }

  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("riders")
    .update({ is_available: isAvailable })
    .eq("id", riderId)
    .eq("business_id", business.businessId)
    .select("id")
    .maybeSingle();

  if (error) {
    return { success: false, message: `Could not update rider: ${error.message}` };
  }

  if (!data) {
    return { success: false, message: "Rider not found or access denied." };
  }

  revalidatePath("/business/riders");
  revalidatePath("/business/dashboard");

  return {
    success: true,
    message: isAvailable ? "Rider is now available." : "Rider is now unavailable.",
  };
}