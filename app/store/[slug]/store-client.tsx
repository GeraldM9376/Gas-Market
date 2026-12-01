"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";

const products = [
  { id: "6kg-refill", name: "6kg Gas Refill", size: "6kg", price: 850, description: "Refill for your existing 6kg cylinder." },
  { id: "13kg-refill", name: "13kg Gas Refill", size: "13kg", price: 1900, description: "Refill for your existing 13kg cylinder." },
  { id: "6kg-new", name: "New 6kg Cylinder", size: "6kg", price: 2800, description: "New cylinder with gas included." },
  { id: "13kg-new", name: "New 13kg Cylinder", size: "13kg", price: 5200, description: "New cylinder with gas included." },
];

export default function StoreClient({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [mobileBasketOpen, setMobileBasketOpen] = useState(false);

  const totalItems = Object.values(basket).reduce((sum, quantity) => sum + quantity, 0);

  const subtotal = products.reduce(
    (sum, product) => sum + product.price * (basket[product.id] || 0),
    0
  );

  const businessName = slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  function updateQuantity(id: string, change: number) {
    setBasket((current) => {
      const next = { ...current };
      const quantity = (next[id] || 0) + change;

      if (quantity <= 0) {
        delete next[id];
      } else {
        next[id] = quantity;
      }

      return next;
    });
  }

  function checkout() {
    if (totalItems === 0) return;

    const query = encodeURIComponent(JSON.stringify(basket));
    router.push(`/store/${encodeURIComponent(slug)}/checkout?basket=${query}`);
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-28">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-lg font-bold text-gray-900">Gas Market</p>
            <p className="text-xs text-gray-500">Business storefront</p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#products"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 sm:inline-flex"
            >
              Products
            </a>
            <a
              href="#information"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 sm:inline-flex"
            >
              Delivery information
            </a>
            <button
              onClick={() => setMobileBasketOpen(true)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-900"
            >
              Basket ({totalItems})
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-7 sm:py-10">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Order directly from
          </p>
          <h1 className="mt-3 text-2xl font-bold text-gray-900 sm:text-4xl">
            {businessName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
            Browse available gas refills and cylinders. Add your products
            to the basket and arrange delivery to your location.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="font-semibold text-gray-900">Free delivery</p>
              <p className="mt-1 text-gray-500">For eligible delivery locations.</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="font-semibold text-gray-900">Pay on delivery</p>
              <p className="mt-1 text-gray-500">Cash or M-Pesa where supported.</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="font-semibold text-gray-900">Order tracking</p>
              <p className="mt-1 text-gray-500">Follow your order after submission.</p>
            </div>
          </div>
        </div>

        <section id="products" className="mt-9 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
                Available products
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Select the products and quantities you need.
              </p>
            </div>
            <p className="text-xs text-gray-500">Prices in KSh</p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 sm:p-5"
              >
                <div className="flex h-32 items-center justify-center rounded-lg bg-gray-50">
                  <div className="flex flex-col items-center">
                    <div className="h-14 w-11 rounded-t-lg rounded-b-md border-2 border-gray-400 bg-white" />
                    <span className="mt-2 text-xs font-medium text-gray-500">
                      {product.size} cylinder
                    </span>
                  </div>
                </div>

                <h3 className="mt-4 font-semibold text-gray-900">{product.name}</h3>
                <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500">
                  {product.description}
                </p>
                <p className="mt-3 text-xl font-bold text-gray-900">
                  KSh {product.price.toLocaleString("en-KE")}
                </p>

                <div className="mt-auto pt-4">
                  {basket[product.id] ? (
                    <div className="flex items-center justify-between rounded-lg border border-gray-200 p-2">
                      <button
                        onClick={() => updateQuantity(product.id, -1)}
                        aria-label={`Remove one ${product.name}`}
                        className="h-9 w-9 rounded-md bg-gray-100 font-semibold text-gray-900"
                      >
                        -
                      </button>
                      <span className="font-semibold text-gray-900">
                        {basket[product.id]}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, 1)}
                        aria-label={`Add one ${product.name}`}
                        className="h-9 w-9 rounded-md bg-gray-900 font-semibold text-white"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => updateQuantity(product.id, 1)}
                      className="w-full rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800"
                    >
                      Add to basket
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="information" className="mt-9 scroll-mt-24 rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <h2 className="font-semibold text-gray-900">Delivery and payment</h2>
          <div className="mt-4 grid gap-5 text-sm sm:grid-cols-2">
            <div>
              <p className="font-semibold text-gray-900">Delivery arrangements</p>
              <p className="mt-1 leading-6 text-gray-500">
                Delivery is free for eligible locations. Your delivery address
                will be collected during checkout.
              </p>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Payment arrangements</p>
              <p className="mt-1 leading-6 text-gray-500">
                Payment is collected when the rider arrives. No advance
                payment is required.
              </p>
            </div>
          </div>
        </section>
      </section>

      {totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white p-3 shadow-lg sm:p-4">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <button
              onClick={() => setMobileBasketOpen(true)}
              className="min-w-0 text-left"
            >
              <p className="text-xs text-gray-500">
                {totalItems} item{totalItems === 1 ? "" : "s"} in basket
              </p>
              <p className="text-lg font-bold text-gray-900">
                KSh {subtotal.toLocaleString("en-KE")}
              </p>
              <p className="text-xs text-green-700">Free delivery</p>
            </button>
            <button
              onClick={checkout}
              className="shrink-0 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Checkout
            </button>
          </div>
        </div>
      )}

      {mobileBasketOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-2xl bg-white p-5 sm:rounded-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Your basket</h2>
              <button
                onClick={() => setMobileBasketOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            <div className="mt-5 max-h-64 space-y-4 overflow-y-auto">
              {products.filter((product) => basket[product.id]).map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{product.name}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      KSh {product.price.toLocaleString("en-KE")} each
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(product.id, -1)}
                      className="h-8 w-8 rounded-md bg-gray-100 text-gray-900"
                    >
                      -
                    </button>
                    <span className="text-sm font-semibold text-gray-900">
                      {basket[product.id]}
                    </span>
                    <button
                      onClick={() => updateQuantity(product.id, 1)}
                      className="h-8 w-8 rounded-md bg-gray-900 text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-gray-200 pt-4">
              <div className="flex justify-between font-bold text-gray-900">
                <span>Total</span>
                <span>KSh {subtotal.toLocaleString("en-KE")}</span>
              </div>
              <p className="mt-1 text-xs text-green-700">Free delivery. Pay on delivery.</p>
              <button
                onClick={checkout}
                className="mt-4 w-full rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white"
              >
                Continue to checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}