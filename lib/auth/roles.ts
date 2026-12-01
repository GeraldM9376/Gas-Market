import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type UserRole =
  | "super_admin"
  | "business_owner"
  | "rider"
  | "customer";

export async function getCurrentUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return null;
  }

  return {
    user,
    profile: profile as {
      id: string;
      full_name: string | null;
      phone: string | null;
      role: UserRole;
    },
  };
}

export async function requireUser() {
  const result = await getCurrentUser();

  if (!result) {
    redirect("/login");
  }

  return result;
}

export async function requireRole(roles: UserRole[]) {
  const result = await requireUser();

  if (!roles.includes(result.profile.role)) {
    redirect("/");
  }

  return result;
}

export async function requireSuperAdmin() {
  return requireRole(["super_admin"]);
}

export async function requireBusinessUser() {
  return requireRole(["business_owner", "super_admin"]);
}

export async function requireRider() {
  return requireRole(["rider"]);
}