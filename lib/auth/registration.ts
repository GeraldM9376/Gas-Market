"use server";

import { createClient } from "@/lib/supabase/server";

export type RegistrationState = {
  error: string;
  success: string;
};

export async function registerBusinessAction(
  _previousState: RegistrationState,
  formData: FormData
): Promise<RegistrationState> {
  const fullName = String(formData.get("fullName") || "").trim();
  const businessName = String(formData.get("businessName") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!fullName || !businessName || !phone || !email || !password) {
    return {
      error: "Complete all fields before submitting.",
      success: "",
    };
  }

  if (password.length < 8) {
    return {
      error: "Your password must contain at least 8 characters.",
      success: "",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      error: "Enter a valid email address.",
      success: "",
    };
  }

  const slugBase = businessName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 45);

  if (!slugBase) {
    return {
      error: "Please enter a valid business name.",
      success: "",
    };
  }

  const businessSlug =
    `${slugBase}-${crypto.randomUUID().slice(0, 8)}`;

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback?next=/business/register`,
      data: {
        full_name: fullName,
        phone,
        signup_type: "business_owner",
        business_name: businessName,
        business_slug: businessSlug,
      },
    },
  });

  if (error) {
    return {
      error:
        error.message.toLowerCase().includes("already registered")
          ? "An account with this email may already exist. Try signing in."
          : "Registration could not be completed. Please check your details and try again.",
      success: "",
    };
  }

  return {
    error: "",
    success:
      "Your registration has been submitted. Check your email if confirmation is required. Your business will remain pending until a Super Admin reviews it.",
  };
}