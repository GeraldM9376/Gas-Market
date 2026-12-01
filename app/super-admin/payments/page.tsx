export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { requireSuperAdmin } from "@/lib/auth/roles";
export default async function SuperAdminPaymentsPage() {
  await requireSuperAdmin();

  const supabase = await createClient();

  const { data: payments, error } = await supabase
    .from("rider_payment_ledger")
    .select("id, business_id, order_id, rider_id, amount, payment_method, transaction_reference, recorded_at")
    .order("recorded_at", { ascending: false })
    .limit(500);

  const total = (payments ?? []).reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Platform payment records</h1>
        <p className="mt-2 text-sm text-slate-600">
          Rider-collected cash and M-Pesa-on-delivery payments recorded by businesses.
        </p>
      </header>

      <section className="rounded-xl border bg-white p-5">
        <p className="text-sm text-slate-500">Recorded collections in latest 500 entries</p>
        <p className="mt-1 text-2xl font-bold">
          KSh {total.toLocaleString("en-KE", { maximumFractionDigits: 2 })}
        </p>
      </section>

      {error ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Could not load platform payments: {error.message}
        </p>
      ) : !payments?.length ? (
        <p className="rounded-xl border p-5 text-sm text-slate-500">
          No payment records found.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Business</th>
                <th className="p-3">Order</th>
                <th className="p-3">Rider</th>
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
                  <td className="p-3">{payment.business_id}</td>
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