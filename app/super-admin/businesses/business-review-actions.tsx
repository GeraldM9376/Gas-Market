"use client";

import { useActionState } from "react";
import {
  approveBusinessAction,
  rejectBusinessAction,
  type ReviewState,
} from "@/lib/auth/business-approvals";

const initialState: ReviewState = {
  error: "",
  success: "",
};

type BusinessReviewActionsProps = {
  businessId: string;
};

export default function BusinessReviewActions({
  businessId,
}: BusinessReviewActionsProps) {
  const [approvalState, approveAction, approving] = useActionState(
    approveBusinessAction,
    initialState
  );

  const [rejectionState, rejectAction, rejecting] = useActionState(
    rejectBusinessAction,
    initialState
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <form action={approveAction}>
          <input type="hidden" name="businessId" value={businessId} />
          <button
            type="submit"
            disabled={approving || rejecting}
            className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {approving ? "Approving..." : "Approve"}
          </button>
        </form>

        <form action={rejectAction}>
          <input type="hidden" name="businessId" value={businessId} />
          <button
            type="submit"
            disabled={approving || rejecting}
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
          >
            {rejecting ? "Rejecting..." : "Reject"}
          </button>
        </form>
      </div>

      {approvalState.error && (
        <p role="alert" className="text-sm text-red-700">
          {approvalState.error}
        </p>
      )}

      {rejectionState.error && (
        <p role="alert" className="text-sm text-red-700">
          {rejectionState.error}
        </p>
      )}

      {(approvalState.success || rejectionState.success) && (
        <p role="status" className="text-sm text-green-700">
          {approvalState.success || rejectionState.success}
        </p>
      )}
    </div>
  );
}