export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard-shell";
import { createClient } from "@/lib/supabase/server";

const activeStatuses = [
  "rider_assigned",
  "picked_up",
  "on_the_way",
  "arriving",
];

function statusLabel(status: string) {
  return status.replaceAll("_", " ");
}

export default async function RiderDeliveriesPage() {
  const supabase = await createClient();

  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) redirect("/login");

  const { data: rider, error: riderError } = await supabase
    .from("riders")
    .select("id, full_name, business_id, is_available")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (riderError) throw new Error(riderError.message);

  if (!rider) {
    return (
      <DashboardShell
        role="rider"
        title="My Deliveries"
        description="Your rider account is not linked to a business rider record yet."
      >
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-semibold text-amber-900">
            Rider account not linked
          </h2>
          <p className="mt-2 text-sm text-amber-800">
            Ask your business administrator to link your rider record to this
            login account. Assigned deliveries will appear here after linking.
          </p>
        </div>
      </DashboardShell>
    );
  }

  const { data: deliveries, error } = await supabase
    .from("orders")
    .select("*")
    .eq("rider_id", rider.id)
    .in("status", activeStatuses)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  const rows = deliveries || [];
  const onTheWay = rows.filter((item) =>
    ["on_the_way", "arriving"].includes(item.status)
  ).length;

  return (
    <DashboardShell
      role="rider"
      title="My Deliveries"
      description={`Deliveries assigned to ${rider.full_name}.`}
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Active assignments</p>
            <p className="mt-2 text-2xl font-semibold">{rows.length}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">On the way</p>
            <p className="mt-2 text-2xl font-semibold">{onTheWay}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Rider availability</p>
            <p className="mt-2 text-lg font-semibold">
              {rider.is_available ? "Available" : "On delivery"}
            </p>
          </div>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Current assignments</h2>

          {rows.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
              <p className="font-medium text-gray-900">No active deliveries</p>
              <p className="mt-2 text-sm text-gray-500">
                New assignments from your business will appear here.
              </p>
            </div>
          ) : (
            rows.map((order) => (
              <article
                key={order.id}
                className="rounded-xl border border-gray-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">
                      Order #{order.order_number ?? order.id.slice(0, 8)}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {order.customer_name || "Customer"}
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                    {statusLabel(order.status)}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <p>{order.customer_phone || "No phone provided"}</p>
                  <p>{order.delivery_address || order.customer_address || "No delivery address"}</p>
                  <p className="font-semibold text-gray-900">
                    KSh {Number(order.total || 0).toLocaleString("en-KE")}
                  </p>
                </div>

                <div className="mt-5">
                  <Link
                    href={`/rider/deliveries/${order.id}`}
                    className="inline-flex rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                  >
                    Manage delivery
                  </Link>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </DashboardShell>
  );
}