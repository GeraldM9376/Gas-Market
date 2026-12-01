export const instant = false;

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";

type Movement = {
  id: string;
  product_id: string;
  order_id: string | null;
  movement_type: string;
  quantity_change: number;
  note: string | null;
  created_at: string;
  products: { name: string } | null;
};

export default async function BusinessInventoryPage() {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: movements, error } = await supabase
    .from("inventory_movements")
    .select(
      "id, product_id, order_id, movement_type, quantity_change, note, created_at, products(name)"
    )
    .eq("business_id", context.businessId)
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        <p className="text-red-700">
          Could not load inventory history: {error.message}
        </p>
      </main>
    );
  }

  const rows = (movements ?? []) as unknown as Movement[];

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6">
      <header>
        <Link href="/business/dashboard" className="text-sm text-blue-700 underline">
          Back to dashboard
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Inventory movement history
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Stock reservations and restorations linked to customer orders.
        </p>
      </header>

      <section className="overflow-hidden rounded-xl border bg-white">
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No inventory movements have been recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Movement</th>
                  <th className="px-4 py-3">Quantity change</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {new Date(row.created_at).toLocaleString("en-KE")}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {row.products?.name ?? "Deleted product"}
                    </td>
                    <td className="px-4 py-3">
                      {row.movement_type.replaceAll("_", " ")}
                    </td>
                    <td className={`px-4 py-3 font-semibold ${
                      row.quantity_change < 0 ? "text-red-700" : "text-emerald-700"
                    }`}>
                      {row.quantity_change > 0 ? "+" : ""}
                      {row.quantity_change}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {row.order_id ? row.order_id.slice(0, 8) : "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {row.note ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}