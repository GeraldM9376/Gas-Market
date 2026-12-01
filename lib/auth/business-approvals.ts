"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export type ReviewState = {
  error: string;
  success: string;
};

async function reviewApplication(
  formData: FormData,
  operation: "approve" | "reject"
): Promise<ReviewState> {
  const businessId = String(formData.get("businessId") || "").trim();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      businessId
    )
  ) {
    return {
      error: "Invalid business application.",
      success: "",
    };
  }

  try {
    await requireSuperAdmin();

    const supabase = await createClient();

    const functionName =
      operation === "approve"
        ? "approve_business_application"
        : "reject_business_application";

    const { error } = await supabase.rpc(functionName, {
      target_business_id: businessId,
    });

    if (error) {
      return {
        error: error.message,
        success: "",
      };
    }

    revalidatePath("/super-admin/businesses");
    revalidatePath("/super-admin/dashboard");

    return {
      error: "",
      success:
        operation === "approve"
          ? "Business approved and activated successfully."
          : "Business application rejected successfully.",
    };
  } catch {
    return {
      error: "You are not authorized to review business applications.",
      success: "",
    };
  }
}

export async function approveBusinessAction(
  _previousState: ReviewState,
  formData: FormData
): Promise<ReviewState> {
  return reviewApplication(formData, "approve");
}

export async function rejectBusinessAction(
  _previousState: ReviewState,
  formData: FormData
): Promise<ReviewState> {
  return reviewApplication(formData, "reject");
}