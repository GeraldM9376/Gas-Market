"use client";

import { useActionState } from "react";
import {
  requestOrderCancellation,
  type CancellationState,
} from "@/lib/customer/tracking-actions";

const initialState: CancellationState = {
  success: false,
  message: "",
};

export default function CancellationButton({ token }: { token: string }) {
  const [state, action, pending] = useActionState(
    requestOrderCancellation,
    initialState
  );

  return (
    <div className="space-y-3">
      <form action={action}>
        <input type="hidden" name="trackingToken" value={token} />
        <button
          type="submit"
          disabled={pending || state.success}
          className="rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-50"
        >
          {pending ? "Sending request..." : "Request cancellation"}
        </button>
      </form>
      {state.message && (
        <p
          role="status"
          className={`text-sm ${state.success ? "text-emerald-700" : "text-red-700"}`}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}