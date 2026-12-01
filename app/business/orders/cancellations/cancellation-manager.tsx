"use client";

import { useState, useTransition } from "react";
import { reviewBusinessCancellation } from "@/lib/business/cancellation-actions";

type CancellationOrder = {
  id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  total: number;
  status: string;
  cancellation_requested_from: string | null;
  created_at: string;
};

export default function CancellationManager({
  orders,
}: {
  orders: CancellationOrder[];
}) {
  const [items, setItems] = useState(orders);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function review(orderId: string, approve: boolean) {
    setBusyId(orderId);
    setMessage("");

    startTransition(async () => {
      const result = await reviewBusinessCancellation(orderId, approve);

      setMessage(result.message);

      if (result.success) {
        setItems((current) => current.filter((item) => item.id !== orderId));
      }

      setBusyId(null);
    });
  }

  return (
    <section className="space-y-4">
      {message && (
        <p role="status" className="rounded-lg bg-slate-100 p-3 text-sm">
          {message}
        </p>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border bg-white p-8 text-center">
          <h2 className="font-semibold text-slate-900">No pending cancellation requests</h2>
          <p className="mt-2 text-sm text-slate-500">
            New customer requests will appear here.
          </p>
        </div>
      ) : (
        items.map((order) => (
          <article key={order.id} className="space-y-4 rounded-xl border bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Order #{order.order_number}
                </h2>
                <p className="text-sm text-slate-500">
                  {order.customer_name} · {order.customer_phone}
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                Cancellation requested
              </span>
            </div>

            <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
              <p>Address: {order.customer_address}</p>
              <p>
                Previous status:{" "}
                {(order.cancellation_requested_from ?? "accepted").replaceAll("_", " ")}
              </p>
              <p>
                Order total: KSh {Number(order.total).toLocaleString("en-KE")}
              </p>
              <p>
                Placed: {new Date(order.created_at).toLocaleString("en-KE")}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={() => review(order.id, true)}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {busyId === order.id ? "Processing..." : "Approve cancellation"}
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={() => review(order.id, false)}
                className="rounded-lg border px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                Reject cancellation
              </button>
            </div>
          </article>
        ))
      )}
    </section>
  );
}