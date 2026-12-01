
const services = [
  {
    number: "01",
    title: "Find a gas supplier",
    description:
      "Access your preferred gas business through its unique website or QR code.",
  },
  {
    number: "02",
    title: "Choose your gas",
    description:
      "View available brands, cylinder sizes, prices and stock before ordering.",
  },
  {
    number: "03",
    title: "Order and receive",
    description:
      "Place your order and follow its progress until it reaches your doorstep.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-gray-900">

      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-5 md:px-16">
        <h1 className="text-2xl font-bold text-green-700">
          Gas Market<span className="text-orange-500">.</span>
        </h1>

        <a
          href="#how-it-works"
          className="rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          Get Started
        </a>
      </nav>

      {/* Hero section */}
      <section className="bg-green-50 px-6 py-24 text-center md:px-16">
        <p className="mb-4 font-semibold uppercase tracking-widest text-green-700">
          Your gas. Your supplier. Your convenience.
        </p>

        <h2 className="mx-auto max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
          Gas delivery made
          <span className="text-green-700"> simple.</span>
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-gray-600">
          Discover gas suppliers, compare available products,
          and order gas from the comfort of your home.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
          <a
            href="#how-it-works"
            className="rounded-lg bg-green-700 px-8 py-4 font-semibold text-white hover:bg-green-800"
          >
            Explore How It Works
          </a>

          <a
            href="#business"
            className="rounded-lg border border-green-700 px-8 py-4 font-semibold text-green-800 hover:bg-green-100"
          >
            Register Your Business
          </a>
        </div>

        <p className="mt-6 text-sm text-gray-500">
          Convenient ordering • Transparent prices • Free delivery
        </p>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-6 py-24 md:px-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold md:text-4xl">
              How Gas Market works
            </h2>

            <p className="mt-4 text-gray-600">
              Three simple steps to get your gas delivered.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.number}
                className="rounded-2xl border border-gray-200 p-8"
              >
                <p className="text-3xl font-bold text-green-700">
                  {service.number}
                </p>

                <h3 className="mt-5 text-xl font-bold">
                  {service.title}
                </h3>

                <p className="mt-3 leading-7 text-gray-600">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business registration introduction */}
      <section
        id="business"
        className="bg-gray-900 px-6 py-20 text-center text-white md:px-16"
      >
        <h2 className="text-3xl font-bold md:text-4xl">
          Own a gas business?
        </h2>

        <p className="mx-auto mt-5 max-w-xl leading-7 text-gray-300">
          Bring your business online. Manage your products,
          prices, stock and customer orders from your own dashboard.
        </p>

        <a
          href="mailto:business@gasmarket.co.ke"
          className="mt-8 inline-block rounded-lg bg-green-600 px-8 py-4 font-semibold text-white hover:bg-green-700"
        >
          Become a Gas Market Partner
        </a>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 text-center text-sm text-gray-500">
        © {2026} Gas Market. All rights reserved.
      </footer>

    </main>
  );
}
