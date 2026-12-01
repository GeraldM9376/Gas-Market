export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
export default async function BusinessPaymentsPage() {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: payments, error } = await supabase
    .from("rider_payment_ledger")
    .select("id, order_id, rider_id, amount, payment_method, transaction_reference, recorded_at")
    .eq("business_id", context.businessId)
    .order("recorded_at", { ascending: false })
    .limit(200);

  const total = (payments ?? []).reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Payment records</h1>
        <p className="mt-2 text-sm text-slate-600">
          Collections recorded by riders for your business.
        </p>
      </header>

      <section className="rounded-xl border bg-white p-5">
        <p className="text-sm text-slate-500">Recorded collections</p>
        <p className="mt-1 text-2xl font-bold">
          KSh {total.toLocaleString("en-KE", { maximumFractionDigits: 2 })}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Based on the latest 200 payment records shown below.
        </p>
      </section>

      {error ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Could not load payment records: {error.message}
        </p>
      ) : !payments?.length ? (
        <p className="rounded-xl border p-5 text-sm text-slate-500">
          No rider payments have been recorded yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Order</th>
                <th className="p-3">Rider ID</th>
                <th className="p-3">Method</th>
                <th className="p-3">Reference</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-t">
                  <td className="p-3">
                    {new Date(payment.recorded_at).toLocaleString("en-KE")}
                  </td>
                  <td className="p-3">{payment.order_id}</td>
                  <td className="p-3">{payment.rider_id}</td>
                  <td className="p-3">
                    {payment.payment_method === "cash_on_delivery" ? "Cash" : "M-Pesa"}
                  </td>
                  <td className="p-3">{payment.transaction_reference ?? "—"}</td>
                  <td className="p-3 text-right font-semibold">
                    KSh {Number(payment.amount).toLocaleString("en-KE")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}