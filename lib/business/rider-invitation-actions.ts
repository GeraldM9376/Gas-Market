"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";

export async function createRiderInvitation(formData: FormData) {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();
  const riderId = String(formData.get("rider_id") || "");

  if (!riderId) throw new Error("Select a rider.");

  const token = randomUUID();

  const { data, error } = await supabase
    .from("riders")
    .update({
      invitation_token_hash: await hashToken(token),
      invitation_expires_at: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    })
    .eq("id", riderId)
    .eq("business_id", context.businessId)
    .is("user_id", null)
    .select("id")
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Rider not found, already linked, or not accessible.");

  revalidatePath("/business/riders/invite");

  return { token, activationPath: "/rider-activation" };
}

async function hashToken(token: string) {
  const { createHash } = await import("crypto");
  return createHash("sha256").update(token).digest("hex");
}