export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard-shell";
import { createClient } from "@/lib/supabase/server";
import RiderAvailability from "./rider-availability";

const activeStatuses = [
  "rider_assigned",
  "picked_up",
  "on_the_way",
  "arriving",
];

export default async function RiderDashboardPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) redirect("/login");

  const { data: rider, error: riderError } = await supabase
    .from("riders")
    .select("id, full_name, is_available")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (riderError) throw new Error(riderError.message);

  if (!rider) {
    return (
      <DashboardShell
        role="rider"
        title="Rider dashboard"
        description="Your delivery workspace."
      >
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-semibold text-amber-900">Account not linked</h2>
          <p className="mt-2 text-sm text-amber-800">
            Your business administrator must link your rider account before
            you can receive deliveries.
          </p>
          <Link
            href="/rider-activation"
            className="mt-4 inline-flex rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white"
          >
            Activate with invitation
          </Link>
        </div>
      </DashboardShell>
    );
  }

  const { count: activeCount, error: activeError } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("rider_id", rider.id)
    .in("status", activeStatuses);

  if (activeError) throw new Error(activeError.message);

  const { count: completedCount, error: completedError } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("rider_id", rider.id)
    .eq("status", "delivered");

  if (completedError) throw new Error(completedError.message);

  const { count: completedToday, error: todayError } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("rider_id", rider.id)
    .eq("status", "delivered")
    .gte(
      "delivered_at",
      new Date(Date.now() + 3 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10) + "T00:00:00+03:00"
    );

  if (todayError) throw new Error(todayError.message);

  return (
    <DashboardShell
      role="rider"
      title={`Welcome, ${rider.full_name}`}
      description="Your delivery activity and availability."
    >
      <div className="space-y-6">
        <RiderAvailability initialAvailable={rider.is_available} />

        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Active deliveries" value={activeCount || 0} />
          <Stat label="Completed today" value={completedToday || 0} />
          <Stat label="All completed deliveries" value={completedCount || 0} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/rider/deliveries"
            className="rounded-xl border border-gray-200 bg-white p-6 hover:border-gray-400"
          >
            <h2 className="font-semibold">My deliveries</h2>
            <p className="mt-2 text-sm text-gray-500">
              View assignments and update delivery progress.
            </p>
          </Link>
          <Link
            href="/rider/history"
            className="rounded-xl border border-gray-200 bg-white p-6 hover:border-gray-400"
          >
            <h2 className="font-semibold">Delivery history</h2>
            <p className="mt-2 text-sm text-gray-500">
              Review completed and cancelled deliveries.
            </p>
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-gray-900">{value}</p>
    </div>
  );
}