"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";

export type CancellationReviewState = {
  success: boolean;
  message: string;
};

export async function reviewBusinessCancellation(
  orderId: string,
  approve: boolean,
  note = ""
): Promise<CancellationReviewState> {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();

  if (!orderId) {
    return {
      success: false,
      message: "Missing order information.",
    };
  }

  const { data, error } = await supabase.rpc("review_order_cancellation", {
    target_order_id: orderId,
    approve_request: approve,
    review_note: note.trim() || null,
  });

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  revalidatePath("/business/orders");
  revalidatePath("/business/orders/cancellations");
  revalidatePath("/business/dashboard");

  return {
    success: true,
    message: String(data?.message ?? "Cancellation review completed."),
  };
}

export async function reviewCancellationAction(
  _previousState: CancellationReviewState,
  formData: FormData
): Promise<CancellationReviewState> {
  const orderId = String(formData.get("orderId") ?? "").trim();
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "");

  if (decision !== "approve" && decision !== "reject") {
    return {
      success: false,
      message: "Invalid cancellation decision.",
    };
  }

  return reviewBusinessCancellation(
    orderId,
    decision === "approve",
    note
  );
}