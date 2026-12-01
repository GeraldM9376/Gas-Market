"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";

const allowedTypes = [
  "order_received",
  "order_accepted",
  "rider_assigned",
  "on_the_way",
  "arriving",
  "delivered",
  "payment_received",
] as const;

type MessageType = (typeof allowedTypes)[number];

export async function logWhatsAppMessage(input: {
  orderId: string;
  phone: string;
  recipientType: "customer" | "rider";
  messageType: MessageType;
}) {
  const context = await requireActiveBusinessContext();

  if (!/^[0-9a-f-]{36}$/i.test(input.orderId)) {
    return { success: false, message: "Invalid order." };
  }

  if (!/^[0-9+\s()-]{7,25}$/.test(input.phone)) {
    return { success: false, message: "Invalid recipient phone number." };
  }

  if (!allowedTypes.includes(input.messageType)) {
    return { success: false, message: "Invalid message type." };
  }

  if (!["customer", "rider"].includes(input.recipientType)) {
    return { success: false, message: "Invalid recipient." };
  }

  const supabase = await createClient();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id")
    .eq("id", input.orderId)
    .eq("business_id", context.businessId)
    .maybeSingle();

  if (orderError || !order) {
    return { success: false, message: "Order not found." };
  }

  const { data: authData } = await supabase.auth.getUser();

  if (!authData.user) {
    return { success: false, message: "Please sign in again." };
  }

  const { error } = await supabase.from("business_whatsapp_logs").insert({
    business_id: context.businessId,
    order_id: input.orderId,
    recipient_phone: input.phone,
    recipient_type: input.recipientType,
    message_type: input.messageType,
    created_by: authData.user.id,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/business/whatsapp");
  return { success: true };
}