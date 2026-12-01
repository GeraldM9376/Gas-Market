export const instant = false;

import Link from "next/link";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";
import CancellationReviewCard from "./cancellation-review-card";

export default async function BusinessCancellationsPage() {
  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      customer_name,
      customer_phone,
      customer_address,
      total,
      created_at,
      rider_id,
      order_items (
        id,
        product_name,
        quantity,
        line_total
      )
    `)
    .eq("business_id", business.businessId)
    .eq("status", "cancellation_requested")
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <main className="mx-auto max-w-5xl space-y-4 p-6">
        <Link href="/business/orders" className="text-sm text-blue-700 underline">
          Back to orders
        </Link>
        <h1 className="text-2xl font-bold">Cancellation requests</h1>
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Could not load cancellation requests: {error.message}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header>
        <Link href="/business/orders" className="text-sm text-blue-700 underline">
          Back to orders
        </Link>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Cancellation requests
        </h1>
        <p className="mt-2 text-slate-600">
          Review customer requests. Approving a cancellation restores reserved stock.
          Rejecting it returns the order to its active stage.
        </p>
      </header>

      <div className="rounded-xl border p-4">
        <p className="text-sm text-slate-500">Waiting for review</p>
        <p className="text-2xl font-bold">{orders?.length ?? 0}</p>
      </div>

      {!orders?.length ? (
        <div className="rounded-xl border p-8 text-center text-slate-600">
          There are no pending cancellation requests.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <CancellationReviewCard
              key={order.id}
              order={{
                ...order,
                order_items: order.order_items ?? [],
              }}
            />
          ))}
        </div>
      )}
    </main>
  );
}