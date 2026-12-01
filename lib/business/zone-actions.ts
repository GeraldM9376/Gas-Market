"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";

function validCoordinates(latitude: number, longitude: number) {
  return Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 && latitude <= 90 &&
    longitude >= -180 && longitude <= 180;
}

export async function addServiceZone(input: {
  name: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
}) {
  const context = await requireActiveBusinessContext();

  const name = input.name.trim();
  if (name.length < 2 || name.length > 80) {
    return { success: false, message: "Zone name must be 2–80 characters." };
  }

  if (!validCoordinates(input.latitude, input.longitude)) {
    return { success: false, message: "Invalid centre coordinates." };
  }

  if (!Number.isFinite(input.radiusKm) || input.radiusKm <= 0 || input.radiusKm > 200) {
    return { success: false, message: "Radius must be greater than 0 and no more than 200 km." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("business_service_zones").insert({
    business_id: context.businessId,
    zone_name: name,
    centre_latitude: input.latitude,
    centre_longitude: input.longitude,
    radius_km: input.radiusKm,
    delivery_fee: 0,
  });

  if (error) return { success: false, message: error.message };

  revalidatePath("/business/zones");
  return { success: true, message: "Delivery zone created." };
}

export async function changeServiceZoneStatus(
  zoneId: string,
  isActive: boolean
) {
  const context = await requireActiveBusinessContext();

  if (!/^[0-9a-f-]{36}$/i.test(zoneId)) {
    return { success: false, message: "Invalid zone." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("business_service_zones")
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq("id", zoneId)
    .eq("business_id", context.businessId);

  if (error) return { success: false, message: error.message };

  revalidatePath("/business/zones");
  return { success: true, message: "Delivery zone updated." };
}

export async function deleteServiceZone(zoneId: string) {
  const context = await requireActiveBusinessContext();

  if (!/^[0-9a-f-]{36}$/i.test(zoneId)) {
    return { success: false, message: "Invalid zone." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("business_service_zones")
    .delete()
    .eq("id", zoneId)
    .eq("business_id", context.businessId);

  if (error) return { success: false, message: error.message };

  revalidatePath("/business/zones");
  return { success: true, message: "Delivery zone deleted." };
}