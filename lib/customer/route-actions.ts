"use server";

import { createClient } from "@/lib/supabase/server";

export type DeliveryRouteResult = {
  available: boolean;
  message: string;
  distanceKm?: number;
  durationMinutes?: number;
  routeUrl?: string;
  updatedAt?: string;
};

export async function getGuestDeliveryRoute(
  token: string
): Promise<DeliveryRouteResult> {
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return { available: false, message: "Invalid tracking link." };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_guest_delivery_coordinates",
      { p_tracking_token: token }
    );

    if (error || !data?.available) {
      return {
        available: false,
        message: String(data?.message ?? error?.message ?? "Route is not available yet."),
      };
    }

    const riderLat = Number(data.rider_latitude);
    const riderLon = Number(data.rider_longitude);
    const customerLat = Number(data.customer_latitude);
    const customerLon = Number(data.customer_longitude);

    const values = [riderLat, riderLon, customerLat, customerLon];

    if (!values.every(Number.isFinite)) {
      return { available: false, message: "The delivery coordinates are invalid." };
    }

    const routeUrl =
      `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=` +
      `${riderLat}%2C${riderLon}%3B${customerLat}%2C${customerLon}`;

    const osrmUrl =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${riderLon},${riderLat};${customerLon},${customerLat}?overview=false`;

    const response = await fetch(osrmUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      headers: { "User-Agent": "GasMarketDelivery/1.0" },
    });

    if (!response.ok) {
      return {
        available: false,
        message: "The route service is temporarily unavailable. Try again shortly.",
        routeUrl,
      };
    }

    const result = await response.json();
    const route = result?.routes?.[0];

    if (result?.code !== "Ok" || !route) {
      return {
        available: false,
        message: "A driving route could not be calculated for these locations.",
        routeUrl,
      };
    }

    return {
      available: true,
      message: "Estimated driving route",
      distanceKm: Number(route.distance) / 1000,
      durationMinutes: Math.max(1, Math.round(Number(route.duration) / 60)),
      routeUrl,
      updatedAt: data.rider_updated_at
        ? String(data.rider_updated_at)
        : undefined,
    };
  } catch {
    return {
      available: false,
      message: "The route service could not be reached. Please try again.",
    };
  }
}