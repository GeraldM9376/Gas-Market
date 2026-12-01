export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard-shell";
import { createClient } from "@/lib/supabase/server";

export default async function RiderHistoryPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) redirect("/login");

  const { data: rider, error: riderError } = await supabase
    .from("riders")
    .select("id")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (riderError) throw new Error(riderError.message);

  if (!rider) {
    return (
      <DashboardShell
        role="rider"
        title="Delivery history"
        description="Your completed delivery records."
      >
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          Your rider account has not been linked yet.
        </p>
      </DashboardShell>
    );
  }

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, total, status, created_at, delivered_at")
    .eq("rider_id", rider.id)
    .in("status", ["delivered", "cancelled"])
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) throw new Error(error.message);

  return (
    <DashboardShell
      role="rider"
      title="Delivery history"
      description="Your latest completed and cancelled assignments."
    >
      <div className="space-y-4">
        <Link
          href="/rider/dashboard"
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          Back to dashboard
        </Link>

        {!orders?.length ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
            <h2 className="font-semibold text-gray-900">No delivery history yet</h2>
            <p className="mt-2 text-sm text-gray-500">
              Completed and cancelled assignments will appear here.
            </p>
          </div>
        ) : (
          orders.map((order) => (
            <article
              key={order.id}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    Order #{order.order_number ?? order.id.slice(0, 8)}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {order.customer_name || "Customer"}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                  order.status === "delivered"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}>
                  {order.status === "delivered" ? "Delivered" : "Cancelled"}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap justify-between gap-3 text-sm">
                <span className="text-gray-500">
                  {order.delivered_at
                    ? `Delivered ${new Date(order.delivered_at).toLocaleString("en-KE")}`
                    : `Created ${new Date(order.created_at).toLocaleString("en-KE")}`}
                </span>
                <span className="font-semibold text-gray-900">
                  KSh {Number(order.total || 0).toLocaleString("en-KE")}
                </span>
              </div>

              <Link
                href={`/rider/deliveries/${order.id}`}
                className="mt-4 inline-flex text-sm font-medium text-blue-700 hover:underline"
              >
                View order
              </Link>
            </article>
          ))
        )}
      </div>
    </DashboardShell>
  );
}