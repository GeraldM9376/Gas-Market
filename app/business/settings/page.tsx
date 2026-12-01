export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import SettingsForm from "./settings-form";
export default async function BusinessSettingsPage() {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: business, error } = await supabase
    .from("businesses")
    .select("name, description, phone, whatsapp, email, address")
    .eq("id", context.businessId)
    .single();

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Business settings</h1>
        <p className="mt-2 text-sm text-slate-600">
          Maintain the contact information customers see when ordering.
        </p>
      </header>

      {error || !business ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Could not load business settings: {error?.message ?? "Business not found."}
        </p>
      ) : (
        <SettingsForm business={business} />
      )}
    </main>
  );
}