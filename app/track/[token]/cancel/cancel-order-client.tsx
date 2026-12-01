"use client";

import Link from "next/link";
import { use, useState, type FormEvent } from "react";

type CancelPageProps = {
  params: Promise<{ token: string }>;
};

export default function CancelOrderClient({ params }: CancelPageProps) {
  const { token } = use(params);

  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!reason) return;

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-7 w-7"
              aria-hidden="true"
            >
              <path
                d="M12 8v4m0 4h.01M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Cancellation request submitted
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600">
            Your request has been recorded in this demonstration. The business
            will need to review it before the order can be cancelled.
          </p>

          <Link
            href={`/track/${encodeURIComponent(token)}`}
            className="mt-7 inline-flex rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Return to order tracking
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/track/${encodeURIComponent(token)}`}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Return to order tracking
        </Link>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Order support
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Request order cancellation
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Tell the business why you want to cancel. Submitting a request does
            not automatically cancel your order.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div>
              <label
                htmlFor="reason"
                className="block text-sm font-semibold text-slate-900"
              >
                Reason for cancellation
              </label>

              <select
                id="reason"
                required
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
              >
                <option value="">Select a reason</option>
                <option value="ordered-by-mistake">I ordered by mistake</option>
                <option value="wrong-product">I selected the wrong product</option>
                <option value="wrong-quantity">I selected the wrong quantity</option>
                <option value="delivery-delay">Delivery is taking too long</option>
                <option value="changed-mind">I changed my mind</option>
                <option value="other">Other reason</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="details"
                className="block text-sm font-semibold text-slate-900"
              >
                Additional information
              </label>

              <textarea
                id="details"
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                rows={4}
                maxLength={500}
                placeholder="Provide any additional information..."
                className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
              />

              <p className="mt-1 text-right text-xs text-slate-500">
                {details.length}/500 characters
              </p>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-medium text-amber-900">
                Important
              </p>
              <p className="mt-1 text-sm leading-6 text-amber-800">
                If the order has already been dispatched, cancellation may
                require additional confirmation from the business.
              </p>
            </div>

            <button
              type="submit"
              disabled={!reason}
              className="w-full rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit cancellation request
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}