"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function recordRiderPayment(
  orderId: string,
  formData: FormData
): Promise<{ success: boolean; message: string }> {
  if (!uuidPattern.test(orderId)) {
    return { success: false, message: "Invalid order reference." };
  }

  const method = String(formData.get("payment_method") || "");
  const reference = String(formData.get("payment_reference") || "").trim();

  if (!["cash_on_delivery", "mpesa_on_delivery"].includes(method)) {
    return { success: false, message: "Invalid payment method." };
  }

  if (method === "mpesa_on_delivery" && !reference) {
    return {
      success: false,
      message: "Enter the M-Pesa transaction reference.",
    };
  }

  if (reference.length > 100) {
    return {
      success: false,
      message: "The payment reference is too long.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.rpc("rider_record_payment", {
    target_order_id: orderId,
    collected_method: method,
    transaction_reference: reference || null,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/rider/deliveries");
  revalidatePath(`/rider/deliveries/${orderId}`);
  revalidatePath("/rider/dashboard");
  revalidatePath("/business/orders");
  revalidatePath("/business/payments");
  revalidatePath("/super-admin/payments");

  return {
    success: true,
    message: "Payment collection recorded successfully.",
  };
}

export async function advanceRiderDelivery(
  orderId: string,
  formData: FormData
): Promise<{ success: boolean; message: string }> {
  if (!uuidPattern.test(orderId)) {
    return { success: false, message: "Invalid order reference." };
  }

  const confirmationCode = String(
    formData.get("confirmation_code") || ""
  ).trim();

  if (confirmationCode && !/^\d{6}$/.test(confirmationCode)) {
    return {
      success: false,
      message: "The delivery confirmation code must contain six digits.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.rpc("rider_advance_delivery", {
    target_order_id: orderId,
    confirmation_code: confirmationCode || null,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/rider/deliveries");
  revalidatePath(`/rider/deliveries/${orderId}`);
  revalidatePath("/rider/dashboard");
  revalidatePath("/rider/history");
  revalidatePath("/business/orders");

  return {
    success: true,
    message: "Delivery status updated successfully.",
  };
}