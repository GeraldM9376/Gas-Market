export const instant = false;

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import CancellationManager from "./cancellation-manager";

export default async function BusinessCancellationsPage() {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_phone, customer_address, total, status, cancellation_requested_from, created_at"
    )
    .eq("business_id", context.businessId)
    .eq("status", "cancellation_requested")
    .order("created_at", { ascending: true });

  if (error) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <p className="text-red-700">Could not load cancellation requests: {error.message}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/business/orders" className="text-sm text-blue-700 underline">
            Back to orders
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            Cancellation requests
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review requests from customers before cancelling accepted orders.
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-800">
          {orders?.length ?? 0} pending
        </span>
      </header>

      <CancellationManager orders={orders ?? []} />
    </main>
  );
}