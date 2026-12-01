"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireSuperAdmin } from "@/lib/auth/roles";

export async function setBusinessStatus(
  businessId: string,
  status: "active" | "suspended" | "rejected" | "pending"
) {
  await requireSuperAdmin();

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_business_status", {
    target_business_id: businessId,
    requested_status: status,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/super-admin/dashboard");
  revalidatePath("/super-admin/businesses");
  revalidatePath("/super-admin/users");

  return { success: true, message: `Business status changed to ${status}.` };
}

export async function updatePlatformUserRole(
  userId: string,
  role: "customer" | "business_owner" | "rider"
) {
  await requireSuperAdmin();

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_user_role", {
    target_user_id: userId,
    requested_role: role,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/super-admin/users");
  revalidatePath("/super-admin/dashboard");

  return { success: true, message: "User role updated." };
}