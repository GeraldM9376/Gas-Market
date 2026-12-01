export default function BusinessStorefrontPage() {
  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-6xl">
        <a href="/business/dashboard" className="text-sm font-medium text-green-700">
          ← Back to dashboard
        </a>

        <div className="mt-6">
          <h1 className="text-3xl font-bold text-gray-900">Your Storefront</h1>
          <p className="mt-2 text-gray-500">
            Manage the public website customers use to order gas from you.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">Storefront address</h2>
            <p className="mt-2 text-sm text-gray-500">
              Every approved business receives its own unique storefront address.
            </p>

            <label className="mt-6 block text-sm font-medium text-gray-700">
              Your store URL
            </label>
            <div className="mt-2 rounded-lg border bg-gray-50 p-4 text-sm text-gray-500">
              https://gasmarket.co.ke/store/your-business
            </div>

            <button
              disabled
              className="mt-4 rounded-lg bg-green-700 px-5 py-3 font-semibold text-white opacity-60"
            >
              Copy store link
            </button>
          </section>

          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">QR code</h2>
            <p className="mt-2 text-sm text-gray-500">
              Customers will scan this code to open your gas ordering page.
            </p>

            <div className="mt-6 flex min-h-48 items-center justify-center rounded-lg border-2 border-dashed bg-gray-50 p-6">
              <div className="text-center">
                <div className="text-5xl">▦</div>
                <p className="mt-3 text-sm text-gray-500">
                  Your unique QR code will appear here.
                </p>
              </div>
            </div>

            <button
              disabled
              className="mt-4 w-full rounded-lg border px-5 py-3 font-semibold text-gray-400"
            >
              Download QR code
            </button>
          </section>
        </div>

        <section className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">Store appearance</h2>
          <p className="mt-2 text-sm text-gray-500">
            Your logo, business name, colours, contact details, products and opening
            status will appear on your public storefront.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-gray-50 p-5">
              <p className="font-semibold text-gray-800">Business branding</p>
              <p className="mt-2 text-sm text-gray-500">
                Upload your logo and choose your storefront colours.
              </p>
              <a href="/business/settings" className="mt-4 inline-block text-sm font-semibold text-green-700">
                Manage business profile →
              </a>
            </div>

            <div className="rounded-lg bg-gray-50 p-5">
              <p className="font-semibold text-gray-800">Products and prices</p>
              <p className="mt-2 text-sm text-gray-500">
                Control which gas products customers can order.
              </p>
              <a href="/business/products" className="mt-4 inline-block text-sm font-semibold text-green-700">
                Manage products →
              </a>
            </div>
          </div>
        </section>

        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm text-blue-900">
          Your storefront URL and QR code will be generated automatically after
          your business is approved and its unique address is created.
        </div>
      </div>
    </main>
  );
}
