"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";

export async function markBusinessNotificationRead(notificationId: string) {
  const context = await requireActiveBusinessContext();

  if (!/^[0-9a-f-]{36}$/i.test(notificationId)) {
    return { success: false, message: "Invalid notification." };
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("business_notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", notificationId)
    .eq("business_id", context.businessId)
    .is("read_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/business/notifications");

  return {
    success: true,
    message: data ? "Notification marked as read." : "Notification was already read.",
  };
}