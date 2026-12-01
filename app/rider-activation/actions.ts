"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function activateRiderAccount(formData: FormData) {
  const supabase = await createClient();
  const token = String(formData.get("invitation_token") || "").trim();

  if (!token) {
    redirect("/rider-activation?error=Enter%20your%20invitation%20token");
  }

  const { error } = await supabase.rpc("claim_rider_invitation", {
    invitation_token: token,
  });

  if (error) {
    redirect(`/rider-activation?error=${encodeURIComponent(error.message)}`);
  }

  redirect("/rider/dashboard");
}