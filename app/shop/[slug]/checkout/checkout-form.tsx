"use client";

import DeliveryLocationFields from "./delivery-location-fields";

import { useActionState, useMemo, useState } from "react";
import {
  createGuestOrder,
  type CheckoutState,
} from "@/lib/customer/checkout-actions";
import OrderQRCode from "@/app/track/[token]/qr-code";

type Product = {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
  weight_kg: number | null;
  category: string;
};

type Props = {
  businessSlug: string;
  products: Product[];
};

const initialState: CheckoutState = {
  success: false,
  message: "",
};

export default function CheckoutForm({ businessSlug, products }: Props) {
  const [state, action, pending] = useActionState(createGuestOrder, initialState);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");

  const selectedItems = useMemo(
    () =>
      products
        .filter((product) => (quantities[product.id] ?? 0) > 0)
        .map((product) => ({
          product_id: product.id,
          quantity: quantities[product.id],
        })),
    [products, quantities]
  );

  const total = products.reduce(
    (sum, product) =>
      sum + product.price * (quantities[product.id] ?? 0),
    0
  );


  if (state.success && state.trackingToken) {
    const trackingUrl = `${window.location.origin}/track/${state.trackingToken}`;
    const qrUrl = `${trackingUrl}/qr`;

    return (
      <section className="space-y-5 rounded-2xl border bg-white p-6">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Order placed</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">
            Order #{state.orderNumber}
          </h2>
          <p className="mt-2 text-sm text-slate-600">{state.message}</p>
        </div>

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Amount due on delivery</p>
          <p className="text-2xl font-bold text-slate-900">
            KSh {Number(state.total).toLocaleString("en-KE")}
          </p>
        </div>

        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Private delivery confirmation code
          </p>
          <p className="my-2 text-3xl font-bold tracking-[0.3em] text-slate-900">
            {state.deliveryCode}
          </p>
          <p className="text-sm text-amber-900">
            Give this code to the rider only when your gas has arrived. Never
            share it before delivery.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900">Your tracking QR code</h3>
          <OrderQRCode value={trackingUrl} />
          <a
            href={qrUrl}
            className="block text-sm font-semibold text-blue-700 underline"
          >
            Open printable QR code page
          </a>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700">Tracking link</p>
          <a href={trackingUrl} className="break-all text-sm text-blue-700 underline">
            {trackingUrl}
          </a>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(trackingUrl)}
            className="block rounded-lg border px-4 py-2 text-sm font-medium"
          >
            Copy tracking link
          </button>
        </div>
      </section>
    );
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="businessSlug" value={businessSlug} />
      <input type="hidden" name="items" value={JSON.stringify(selectedItems)} />
      <input type="hidden" name="paymentMethod" value={paymentMethod} />
      <input type="hidden" name="customerLatitude" value={latitude} />
      <input type="hidden" name="customerLongitude" value={longitude} />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Your order</h2>

        {products.map((product) => {
          const quantity = quantities[product.id] ?? 0;

          return (
            <div
              key={product.id}
              className="flex items-center justify-between gap-4 rounded-xl border p-4"
            >
              <div className="min-w-0">
                <p className="font-medium text-slate-900">{product.name}</p>
                <p className="text-sm text-slate-500">
                  KSh {product.price.toLocaleString("en-KE")}
                  {product.weight_kg ? ` · ${product.weight_kg} kg` : ""}
                </p>
                <p className="text-xs text-slate-500">
                  {product.stock_quantity} available
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={quantity === 0}
                  onClick={() =>
                    setQuantities((current) => ({
                      ...current,
                      [product.id]: Math.max(0, quantity - 1),
                    }))
                  }
                  className="h-9 w-9 rounded-lg border disabled:opacity-40"
                >
                  -
                </button>
                <span className="w-6 text-center tabular-nums">{quantity}</span>
                <button
                  type="button"
                  disabled={quantity >= Math.min(20, product.stock_quantity)}
                  onClick={() =>
                    setQuantities((current) => ({
                      ...current,
                      [product.id]: quantity + 1,
                    }))
                  }
                  className="h-9 w-9 rounded-lg border disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>
          );
        })}

        <div className="flex justify-between border-t pt-4 font-semibold">
          <span>Subtotal</span>
          <span>KSh {total.toLocaleString("en-KE")}</span>
        </div>
        <p className="text-sm text-emerald-700">
          Delivery is free. No delivery fee will be added.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Delivery details</h2>
        <input
          name="customerName"
          required
          minLength={2}
          placeholder="Full name"
          className="w-full rounded-xl border px-4 py-3"
        />
        <input
          name="customerPhone"
          required
          type="tel"
          placeholder="Phone number"
          className="w-full rounded-xl border px-4 py-3"
        />
        <textarea
          name="customerAddress"
          required
          minLength={5}
          rows={3}
          placeholder="Delivery address, estate, landmark and directions"
          className="w-full rounded-xl border px-4 py-3"
        />

      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">Payment on delivery</h2>
        <label className="flex items-center gap-3 rounded-xl border p-4">
          <input
            type="radio"
            checked={paymentMethod === "cash_on_delivery"}
            onChange={() => setPaymentMethod("cash_on_delivery")}
          />
          Cash on delivery
        </label>
        <label className="flex items-center gap-3 rounded-xl border p-4">
          <input
            type="radio"
            checked={paymentMethod === "mpesa_on_delivery"}
            onChange={() => setPaymentMethod("mpesa_on_delivery")}
          />
          M-Pesa on delivery
        </label>
      </section>

      {state.message && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <DeliveryLocationFields />
<button
        type="submit"
        disabled={pending || selectedItems.length === 0 || total <= 0}
        className="w-full rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Placing order..." : "Place order"}
      </button>
    </form>
  );
}