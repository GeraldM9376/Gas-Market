"use client";

import { useActionState } from "react";
import {
  reviewCancellationAction,
  type CancellationReviewState,
} from "@/lib/business/cancellation-actions";

const initialState: CancellationReviewState = {
  success: false,
  message: "",
};

type OrderItem = {
  id: string;
  product_name: string | null;
  quantity: number | null;
  line_total: number | null;
};

type CancellationOrder = {
  id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  customer_address: string | null;
  total: number;
  created_at: string;
  rider_id: string | null;
  order_items: OrderItem[];
};

export default function CancellationReviewCard({
  order,
}: {
  order: CancellationOrder;
}) {
  const [state, action, pending] = useActionState(
    reviewCancellationAction,
    initialState
  );

  return (
    <article className="space-y-4 rounded-2xl border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Order #{order.order_number}
          </h2>
          <p className="text-sm text-slate-500">
            Requested {new Date(order.created_at).toLocaleString("en-KE")}
          </p>
        </div>
        <p className="font-bold text-slate-900">
          KSh {Number(order.total).toLocaleString("en-KE")}
        </p>
      </div>

      <div className="space-y-1 text-sm text-slate-700">
        <p><strong>Customer:</strong> {order.customer_name}</p>
        <p><strong>Phone:</strong> {order.customer_phone}</p>
        <p><strong>Address:</strong> {order.customer_address || "Not provided"}</p>
        <p>
          <strong>Rider:</strong>{" "}
          {order.rider_id ? "Already assigned" : "Not assigned"}
        </p>
      </div>

      <div className="border-t pt-3">
        <h3 className="mb-2 text-sm font-semibold">Ordered products</h3>
        <ul className="space-y-1 text-sm text-slate-600">
          {(order.order_items ?? []).map((item) => (
            <li key={item.id} className="flex justify-between gap-3">
              <span>{item.product_name || "Product"} × {item.quantity}</span>
              <span>
                KSh {Number(item.line_total ?? 0).toLocaleString("en-KE")}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <form action={action} className="space-y-3 border-t pt-3">
        <input type="hidden" name="orderId" value={order.id} />
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Review note (optional)</span>
          <textarea
            name="note"
            maxLength={500}
            rows={2}
            placeholder="Reason for approving or rejecting"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            name="decision"
            value="approve"
            disabled={pending}
            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {pending ? "Saving..." : "Approve cancellation"}
          </button>
          <button
            type="submit"
            name="decision"
            value="reject"
            disabled={pending}
            className="rounded-lg border px-4 py-2 text-sm font-semibold text-slate-800 disabled:opacity-50"
          >
            Reject request
          </button>
        </div>

        {state.message && (
          <p
            role="status"
            className={`text-sm ${state.success ? "text-emerald-700" : "text-red-700"}`}
          >
            {state.message}
          </p>
        )}
      </form>
    </article>
  );
}