export const instant = false;

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireSuperAdmin } from "@/lib/auth/roles";
function Metric({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">
        {value.toLocaleString("en-KE")}
      </p>
    </div>
  );
}

export default async function SuperAdminDashboard() {
  await requireSuperAdmin();
  const supabase = await createClient();

  const [
    users,
    businesses,
    pendingBusinesses,
    activeBusinesses,
    orders,
    openOrders,
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("businesses").select("id", { count: "exact", head: true }),
    supabase.from("businesses").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("businesses").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("status", [
      "received",
      "accepted",
      "rider_assigned",
      "picked_up",
      "on_the_way",
      "arriving",
    ]),
  ]);

  const cards = [
    { label: "Registered users", value: users.count ?? 0 },
    { label: "Total businesses", value: businesses.count ?? 0 },
    { label: "Pending businesses", value: pendingBusinesses.count ?? 0 },
    { label: "Active businesses", value: activeBusinesses.count ?? 0 },
    { label: "Total orders", value: orders.count ?? 0 },
    { label: "Active deliveries", value: openOrders.count ?? 0 },
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-7 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Platform overview</h1>
        <p className="mt-2 text-sm text-slate-600">
          Monitor users, businesses and delivery activity across Gas Market.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Metric key={card.label} {...card} />
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Administration</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Link className="rounded-xl border p-5 font-semibold hover:bg-slate-50" href="/super-admin/businesses">
            Business applications and approvals
          </Link>
          <Link className="rounded-xl border p-5 font-semibold hover:bg-slate-50" href="/super-admin/users">
            Manage platform users
          </Link>
          <Link className="rounded-xl border p-5 font-semibold hover:bg-slate-50" href="/super-admin/orders">
            Monitor all orders
          </Link>
        </div>
      </section>

      <p className="text-xs text-slate-500">
        Dashboard figures are live database counts. If a query fails, check the
        corresponding table permissions and database migration.
      </p>
    </main>
  );
}