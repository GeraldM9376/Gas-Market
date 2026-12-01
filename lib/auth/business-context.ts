import { redirect } from "next/navigation";
import {
  requireBusinessUser,
  type UserRole,
} from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export type BusinessContext = {
  businessId: string;
  businessName: string;
  businessSlug: string;
  businessStatus: "pending" | "active" | "suspended" | "rejected";
  membershipRole: "owner" | "manager" | "staff" | "super_admin";
  userRole: UserRole;
};

export async function getBusinessContext(
  requestedBusinessId?: string
): Promise<BusinessContext | null> {
  const { user, profile } = await requireBusinessUser();
  const supabase = await createClient();

  let businessId = requestedBusinessId;
  let membershipRole: BusinessContext["membershipRole"] = "super_admin";

  if (profile.role !== "super_admin") {
    const { data: memberships, error: membershipError } = await supabase
      .from("business_members")
      .select("business_id, role")
      .eq("user_id", user.id);

    if (membershipError || !memberships?.length) {
      return null;
    }

    const membership = requestedBusinessId
      ? memberships.find((item) => item.business_id === requestedBusinessId)
      : memberships[0];

    if (!membership) {
      return null;
    }

    businessId = membership.business_id;
    membershipRole = membership.role as BusinessContext["membershipRole"];
  }

  if (!businessId) {
    return null;
  }

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .select("id, name, slug, status")
    .eq("id", businessId)
    .single();

  if (businessError || !business) {
    return null;
  }

  return {
    businessId: business.id,
    businessName: business.name,
    businessSlug: business.slug,
    businessStatus: business.status,
    membershipRole,
    userRole: profile.role,
  };
}

export async function requireActiveBusinessContext(
  requestedBusinessId?: string
): Promise<BusinessContext> {
  const context = await getBusinessContext(requestedBusinessId);

  if (!context) {
    redirect("/business/register");
  }

  if (context.businessStatus !== "active") {
    redirect("/business/register?status=pending");
  }

  return context;
}