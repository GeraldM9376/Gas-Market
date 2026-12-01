"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  advanceRiderDelivery,
  recordRiderPayment,
} from "@/lib/rider/delivery-actions";

type OrderItem = {
  id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type Order = {
  id: string;
  order_number: number;
  status: string;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_latitude: number | null;
  customer_longitude: number | null;
  payment_method: string;
  payment_status: string;
  subtotal: number;
  total: number;
  created_at: string;
  delivered_at: string | null;
  items: OrderItem[];
};

const stages = [
  { value: "rider_assigned", label: "Assigned" },
  { value: "picked_up", label: "Picked up" },
  { value: "on_the_way", label: "On the way" },
  { value: "arriving", label: "Arrived" },
  { value: "delivered", label: "Delivered" },
];

function money(value: number) {
  return `KSh ${Number(value).toLocaleString("en-KE")}`;
}

function paymentLabel(method: string) {
  if (method === "cash_on_delivery") return "Cash on delivery";
  if (method === "mpesa_on_delivery") return "M-Pesa on delivery";
  return method.replaceAll("_", " ");
}

export default function RiderDeliveryDetailClient({
  order,
}: {
  order: Order;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [paymentReference, setPaymentReference] = useState("");
  const [confirmationCode, setConfirmationCode] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeSuccess, setNoticeSuccess] = useState(false);

  const currentStage = stages.findIndex(
    (stage) => stage.value === order.status
  );

  const isDelivered = order.status === "delivered";
  const isArriving = order.status === "arriving";
  const isPaid = order.payment_status === "paid";
  const isMpesa = order.payment_method === "mpesa_on_delivery";

  function showResult(success: boolean, message: string) {
    setNotice(message);
    setNoticeSuccess(success);

    if (success) {
      router.refresh();
    }
  }

  function handlePayment() {
    setNotice("");

    if (isMpesa && !paymentReference.trim()) {
      showResult(false, "Enter the M-Pesa transaction reference.");
      return;
    }

    const formData = new FormData();
    formData.set("payment_method", order.payment_method);
    formData.set("payment_reference", paymentReference.trim());

    startTransition(async () => {
      const result = await recordRiderPayment(order.id, formData);
      showResult(result.success, result.message);
    });
  }

  function handleAdvance() {
    setNotice("");

    if (isArriving && !isPaid) {
      showResult(false, "Record payment before completing delivery.");
      return;
    }

    if (isArriving && !/^\d{6}$/.test(confirmationCode)) {
      showResult(false, "Enter the customer's six-digit delivery code.");
      return;
    }

    const formData = new FormData();

    if (isArriving) {
      formData.set("confirmation_code", confirmationCode);
    }

    startTransition(async () => {
      const result = await advanceRiderDelivery(order.id, formData);
      showResult(result.success, result.message);
    });
  }

  const nextStage = stages[currentStage + 1];

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">
            Customer and delivery details
          </h2>

          <div className="mt-5 space-y-4 text-sm">
            <div>
              <p className="text-gray-500">Customer</p>
              <p className="mt-1 font-semibold text-gray-900">
                {order.customer_name}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Phone</p>
              <a
                href={`tel:${order.customer_phone}`}
                className="mt-1 inline-block font-medium text-blue-700 underline"
              >
                {order.customer_phone}
              </a>
            </div>

            <div>
              <p className="text-gray-500">Delivery address</p>
              <p className="mt-1 font-medium text-gray-900">
                {order.customer_address}
              </p>
            </div>

            {order.customer_latitude !== null &&
              order.customer_longitude !== null && (
                <a
                  href={`https://www.google.com/maps?q=${order.customer_latitude},${order.customer_longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex rounded-lg border px-4 py-2 font-medium text-blue-700"
                >
                  Open customer location in Maps
                </a>
              )}

            <div className="border-t border-gray-100 pt-4">
              <p className="text-gray-500">Order total</p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {money(order.total)}
              </p>
              <p className="mt-1 text-xs text-green-700">
                Delivery charge: Free
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Order items</h2>

          <div className="mt-4 space-y-4">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-4 border-b border-gray-100 pb-3 text-sm"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {item.product_name}
                  </p>
                  <p className="mt-1 text-gray-500">
                    {item.quantity} × {money(item.unit_price)}
                  </p>
                </div>
                <p className="font-semibold text-gray-900">
                  {money(item.line_total)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between font-bold">
            <span>Total</span>
            <span>{money(order.total)}</span>
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="font-semibold text-gray-900">Delivery progress</h2>

        <div className="mt-5 space-y-4">
          {stages.map((stage, index) => (
            <div key={stage.value} className="flex items-center gap-3">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  index <= currentStage
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {index + 1}
              </div>

              <span
                className={`text-sm ${
                  index === currentStage
                    ? "font-bold text-gray-900"
                    : "text-gray-500"
                }`}
              >
                {stage.label}
              </span>

              {index === currentStage && (
                <span className="ml-auto text-xs font-semibold text-blue-700">
                  Current
                </span>
              )}
            </div>
          ))}
        </div>

        {nextStage && (
          <button
            type="button"
            onClick={handleAdvance}
            disabled={isPending}
            className="mt-7 w-full rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isPending
              ? "Updating..."
              : isArriving
                ? "Confirm delivery and complete"
                : `Update to ${nextStage.label}`}
          </button>
        )}

        {isDelivered && (
          <div className="mt-6 rounded-lg bg-green-50 p-4">
            <p className="font-semibold text-green-800">
              Delivery successfully completed
            </p>
            {order.delivered_at && (
              <p className="mt-1 text-sm text-green-700">
                {new Date(order.delivered_at).toLocaleString("en-KE")}
              </p>
            )}
          </div>
        )}
      </section>

      {isArriving && !isDelivered && (
        <>
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold text-gray-900">
              Payment collection on delivery
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Payment method selected by customer:{" "}
              <strong>{paymentLabel(order.payment_method)}</strong>
            </p>

            {isPaid ? (
              <div className="mt-4 rounded-lg bg-green-50 p-4 text-sm font-medium text-green-800">
                Payment has been recorded successfully.
              </div>
            ) : (
              <>
                {isMpesa && (
                  <div className="mt-4">
                    <label
                      htmlFor="payment-reference"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      M-Pesa transaction reference
                    </label>
                    <input
                      id="payment-reference"
                      value={paymentReference}
                      onChange={(event) =>
                        setPaymentReference(event.target.value.toUpperCase())
                      }
                      maxLength={100}
                      placeholder="Enter transaction reference"
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={handlePayment}
                  disabled={isPending}
                  className="mt-5 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 disabled:opacity-50"
                >
                  {isPending ? "Recording..." : "Record payment collected"}
                </button>
              </>
            )}

            <p className="mt-3 text-xs text-gray-500">
              Payment is recorded manually after collection. No online
              prepayment or automatic M-Pesa processing is used.
            </p>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold text-gray-900">
              Customer delivery confirmation
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Ask the customer for the six-digit code shown when they placed
              the order. Only enter it after handing over the gas order.
            </p>

            <label
              htmlFor="delivery-code"
              className="mb-2 mt-4 block text-sm font-medium text-gray-700"
            >
              Six-digit confirmation code
            </label>

            <input
              id="delivery-code"
              value={confirmationCode}
              onChange={(event) =>
                setConfirmationCode(
                  event.target.value.replace(/\D/g, "").slice(0, 6)
                )
              }
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              className="w-full max-w-sm rounded-lg border border-gray-300 px-4 py-3 text-center text-2xl font-bold tracking-[0.4em] text-gray-900"
            />

            <p className="mt-3 text-xs text-gray-500">
              Delivery cannot be completed until payment is recorded and the
              customer's code is verified.
            </p>
          </section>
        </>
      )}

      {notice && (
        <div
          role="status"
          className={`rounded-lg border p-4 text-sm ${
            noticeSuccess
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {notice}
        </div>
      )}
    </div>
  );
}