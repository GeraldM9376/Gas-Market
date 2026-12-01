export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import ZoneManager from "./zone-manager";
export default async function BusinessZonesPage() {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: zones, error } = await supabase
    .from("business_service_zones")
    .select("id, zone_name, centre_latitude, centre_longitude, radius_km, is_active")
    .eq("business_id", context.businessId)
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Delivery zones</h1>
        <p className="mt-2 text-sm text-slate-600">
          Configure the areas your business serves.
        </p>
      </header>

      {error ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Could not load delivery zones: {error.message}
        </p>
      ) : (
        <ZoneManager zones={zones ?? []} />
      )}
    </main>
  );
}