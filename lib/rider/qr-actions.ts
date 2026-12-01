"use server";

import { createClient } from "@/lib/supabase/server";

export async function resolveRiderQrToken(token: string) {
  if (!/^[a-fA-F0-9]{64}$/.test(token)) {
    return {
      success: false,
      message: "This is not a valid order tracking QR code.",
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "resolve_rider_tracking_qr",
    { p_tracking_token: token }
  );

  if (error || !data) {
    return {
      success: false,
      message: error?.message ?? "Could not verify this delivery.",
    };
  }

  return {
    success: true,
    orderId: data as string,
  };
}