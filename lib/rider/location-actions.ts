"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateRiderGpsLocation(latitude: number, longitude: number) {
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return { success: false, message: "Invalid GPS coordinates." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("update_rider_gps_location", {
    p_latitude: latitude,
    p_longitude: longitude,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/rider/dashboard");
  revalidatePath("/rider/location");

  return {
    success: true,
    message: "Your GPS location has been updated.",
    updatedAt: String(data?.updated_at ?? new Date().toISOString()),
  };
}

export async function getGuestRiderGpsLocation(token: string) {
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return { available: false, message: "Invalid tracking link." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_guest_rider_location", {
    p_tracking_token: token,
  });

  if (error || !data) {
    return {
      available: false,
      message: error?.message ?? "Rider location is unavailable.",
    };
  }

  return {
    available: Boolean(data.available),
    message: String(data.message ?? ""),
    latitude: data.latitude == null ? undefined : Number(data.latitude),
    longitude: data.longitude == null ? undefined : Number(data.longitude),
    updatedAt: data.updated_at ? String(data.updated_at) : undefined,
  };
}