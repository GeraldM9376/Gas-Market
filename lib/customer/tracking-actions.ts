"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type CancellationState = {
  success: boolean;
  message: string;
};

export async function requestOrderCancellation(
  _previousState: CancellationState,
  formData: FormData
): Promise<CancellationState> {
  const token = String(formData.get("trackingToken") ?? "").trim();

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return { success: false, message: "The tracking link is invalid." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "request_guest_order_cancellation",
    { p_tracking_token: token }
  );

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath(`/track/${token}`);

  return {
    success: true,
    message: String(data?.message ?? "Your request has been processed."),
  };
}