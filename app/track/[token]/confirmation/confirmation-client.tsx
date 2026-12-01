"use client";

import { use } from "react";
import Link from "next/link";

export default function DeliveryConfirmationClient({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-xl">
        <Link
          href={`/track/${encodeURIComponent(token)}`}
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          Back to order tracking
        </Link>

        <section className="mt-6 rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Delivery security
          </p>

          <h1 className="mt-3 text-2xl font-bold text-gray-900">
            Delivery confirmation code
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-600">
            Your confirmation code helps the business verify that your order
            has been handed over to you.
          </p>

          <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 px-5 py-8 text-center">
            <p className="text-sm font-medium text-gray-500">
              Demonstration confirmation code
            </p>
            <p className="mt-4 text-4xl font-bold tracking-[0.35em] text-gray-900">
              4829
            </p>
          </div>

          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4">
            <h2 className="text-sm font-semibold text-red-900">
              Keep your code private
            </h2>
            <p className="mt-2 text-sm leading-6 text-red-800">
              Only give the code to the rider after you have physically
              received and checked your gas order. Do not share it over the
              phone or before delivery.
            </p>
          </div>

          <div className="mt-6 rounded-lg border border-gray-200 p-4">
            <h2 className="font-semibold text-gray-900">Payment instructions</h2>

            <div className="mt-4 space-y-4 text-sm">
              <div>
                <p className="font-medium text-gray-900">Cash on delivery</p>
                <p className="mt-1 leading-5 text-gray-500">
                  Pay the rider after receiving your order.
                </p>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="font-medium text-gray-900">M-Pesa on delivery</p>
                <p className="mt-1 leading-5 text-gray-500">
                  Where supported, make your M-Pesa payment when the rider
                  arrives. Confirm the payment message and transaction details.
                </p>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <p className="font-medium text-gray-900">Delivery charge</p>
                <p className="mt-1 leading-5 text-green-700">
                  Free delivery. No delivery fee is added.
                </p>
              </div>
            </div>
          </div>

          <Link
            href={`/track/${encodeURIComponent(token)}`}
            className="mt-7 inline-flex w-full justify-center rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Return to order tracking
          </Link>

          <p className="mt-5 text-xs leading-5 text-gray-400">
            Demonstration only. The displayed code is not unique or securely
            verified. Production codes will be generated and verified by the server.
          </p>
        </section>
      </div>
    </main>
  );
}