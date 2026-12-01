export const instant = false;

import Link from "next/link";

const products = [
  { id: "6kg-refill", name: "6kg Gas Refill", price: 850 },
  { id: "13kg-refill", name: "13kg Gas Refill", price: 1900 },
  { id: "6kg-new", name: "New 6kg Cylinder", price: 2800 },
  { id: "13kg-new", name: "New 13kg Cylinder", price: 5200 },
];

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ basket?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;

  let basket: Record<string, number> = {};

  try {
    const parsed = JSON.parse(query.basket || "{}");

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      basket = parsed;
    }
  } catch {
    basket = {};
  }

  const items = products
    .filter((product) => Number.isInteger(basket[product.id]) && basket[product.id] > 0)
    .map((product) => ({
      ...product,
      quantity: Math.min(basket[product.id], 50),
    }));

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href={`/store/${encodeURIComponent(slug)}`}
          className="text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          Back to store
        </Link>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
          <p className="mt-2 text-sm text-gray-500">
            Provide your delivery details. Payment is collected when your order arrives.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-xl border border-gray-200 bg-white p-8 text-center">
            <h2 className="text-lg font-semibold text-gray-900">Your basket is empty</h2>
            <p className="mt-2 text-sm text-gray-500">
              Return to the store and select the products you need.
            </p>
            <Link
              href={`/store/${encodeURIComponent(slug)}`}
              className="mt-5 inline-flex rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
            <section className="rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Delivery information
              </h2>

              <form className="mt-6 space-y-5">
                <div>
                  <label htmlFor="customerName" className="mb-2 block text-sm font-medium text-gray-700">
                    Full name
                  </label>
                  <input
                    id="customerName"
                    name="customerName"
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="mb-2 block text-sm font-medium text-gray-700">
                    Phone number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    required
                    type="tel"
                    autoComplete="tel"
                    placeholder="07XX XXX XXX"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
                  />
                </div>

                <div>
                  <label htmlFor="area" className="mb-2 block text-sm font-medium text-gray-700">
                    Estate or area
                  </label>
                  <input
                    id="area"
                    name="area"
                    required
                    placeholder="Enter your estate or area"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
                  />
                </div>

                <div>
                  <label htmlFor="address" className="mb-2 block text-sm font-medium text-gray-700">
                    Delivery location or directions
                  </label>
                  <textarea
                    id="address"
                    name="address"
                    required
                    rows={3}
                    placeholder="Describe your location and nearby landmarks"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
                  />
                </div>

                <div>
                  <label htmlFor="instructions" className="mb-2 block text-sm font-medium text-gray-700">
                    Additional instructions (optional)
                  </label>
                  <textarea
                    id="instructions"
                    name="instructions"
                    rows={2}
                    placeholder="Any instructions for the rider"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
                  />
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <h3 className="font-semibold text-gray-900">Payment on delivery</h3>
                  <p className="mt-1 text-sm leading-5 text-gray-500">
                    No advance payment is required. Pay when the rider delivers your order.
                  </p>

                  <div className="mt-4 space-y-3">
                    <label className="flex items-start gap-3 text-sm text-gray-700">
                      <input type="radio" name="paymentMethod" value="cash_on_delivery" defaultChecked className="mt-1" />
                      <span>
                        <span className="block font-medium text-gray-900">Cash on delivery</span>
                        <span className="text-gray-500">Pay the rider in cash when your order arrives.</span>
                      </span>
                    </label>

                    <label className="flex items-start gap-3 text-sm text-gray-700">
                      <input type="radio" name="paymentMethod" value="mpesa_on_delivery" className="mt-1" />
                      <span>
                        <span className="block font-medium text-gray-900">M-Pesa on delivery</span>
                        <span className="text-gray-500">Pay using M-Pesa when the rider arrives, where supported.</span>
                      </span>
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-lg bg-gray-400 px-5 py-3 text-sm font-semibold text-white"
                >
                  Order submission will be enabled after backend integration
                </button>

                <p className="text-center text-xs leading-5 text-gray-400">
                  Your details and order will be securely submitted when the ordering backend is connected.
                </p>
              </form>
            </section>

            <aside className="h-fit rounded-xl border border-gray-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-gray-900">Order summary</h2>

              <div className="mt-5 space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-4 text-sm">
                    <div>
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="mt-1 text-gray-500">Quantity: {item.quantity}</p>
                    </div>
                    <p className="font-medium text-gray-900">
                      KSh {(item.price * item.quantity).toLocaleString("en-KE")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3 border-t border-gray-200 pt-5 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>KSh {subtotal.toLocaleString("en-KE")}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery</span>
                  <span className="font-medium text-green-700">Free</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-4 text-base font-bold text-gray-900">
                  <span>Total due on delivery</span>
                  <span>KSh {subtotal.toLocaleString("en-KE")}</span>
                </div>
              </div>

              <div className="mt-5 rounded-lg bg-gray-50 p-4 text-sm leading-5 text-gray-600">
                Payment is made directly when the order arrives. No online prepayment is requested.
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}