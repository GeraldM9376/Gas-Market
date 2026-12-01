export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { requireSuperAdmin } from "@/lib/auth/roles";
export default async function SuperAdminOrdersPage() {
  await requireSuperAdmin();
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      customer_name,
      customer_phone,
      status,
      payment_method,
      payment_status,
      total,
      created_at,
      businesses (name)
    `)
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Platform orders</h1>
        <p className="mt-2 text-sm text-slate-600">
          Read-only monitoring of orders across all registered businesses.
        </p>
      </header>

      {error ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Could not load orders: {error.message}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Order</th>
                <th className="p-3">Business</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Order status</th>
                <th className="p-3">Payment</th>
                <th className="p-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders?.map((order) => {
                const business = Array.isArray(order.businesses)
                  ? order.businesses[0]
                  : order.businesses;

                return (
                  <tr key={order.id} className="border-t">
                    <td className="p-3 font-semibold">#{order.order_number}</td>
                    <td className="p-3">{business?.name || "Unknown business"}</td>
                    <td className="p-3">
                      <p>{order.customer_name}</p>
                      <p className="text-xs text-slate-500">{order.customer_phone}</p>
                    </td>
                    <td className="p-3 font-medium">
                      KSh {Number(order.total ?? 0).toLocaleString("en-KE")}
                    </td>
                    <td className="p-3 capitalize">
                      {String(order.status).replaceAll("_", " ")}
                    </td>
                    <td className="p-3">
                      <p className="capitalize">{String(order.payment_status).replaceAll("_", " ")}</p>
                      <p className="text-xs text-slate-500">
                        {String(order.payment_method).replaceAll("_", " ")}
                      </p>
                    </td>
                    <td className="p-3">
                      {new Date(order.created_at).toLocaleString("en-KE")}
                    </td>
                  </tr>
                );
              })}
              {!orders?.length && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-500">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}