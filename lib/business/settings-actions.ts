"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";

export type BusinessSettingsState = {
  success: boolean;
  message: string;
};

export async function updateBusinessSettings(
  _previousState: BusinessSettingsState,
  formData: FormData
): Promise<BusinessSettingsState> {
  const context = await requireActiveBusinessContext();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();

  if (name.length < 2 || name.length > 100) {
    return {
      success: false,
      message: "Business name must be between 2 and 100 characters.",
    };
  }

  if (!phone || phone.length > 30 || address.length > 300) {
    return {
      success: false,
      message: "Enter a valid phone number and address.",
    };
  }

  if (whatsapp.length > 30 || description.length > 2000) {
    return {
      success: false,
      message: "Some fields exceed their allowed length.",
    };
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      success: false,
      message: "Enter a valid email address.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("businesses")
    .update({
      name,
      description: description || null,
      phone,
      whatsapp: whatsapp || null,
      email: email || null,
      address,
      updated_at: new Date().toISOString(),
    })
    .eq("id", context.businessId);

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  revalidatePath("/business/settings");
  revalidatePath("/business/dashboard");

  return {
    success: true,
    message: "Business settings saved.",
  };
}