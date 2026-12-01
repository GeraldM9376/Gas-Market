export const instant = false;

import Link from "next/link";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";

const sections = [
  {
    title: "Orders",
    description: "Receive, manage and process customer orders.",
    href: "/business/orders",
    icon: "01",
  },
  {
    title: "Products & Stock",
    description: "Manage gas brands, cylinder sizes, prices and inventory.",
    href: "/business/products",
    icon: "02",
  },
  {
    title: "Customers",
    description: "View customer contacts and order history.",
    href: "/business/customers",
    icon: "03",
  },
  {
    title: "Riders & Deliveries",
    description: "Manage riders and assign delivery orders.",
    href: "/business/riders",
    icon: "04",
  },
  {
    title: "Storefront & QR",
    description: "Manage your public ordering page and QR code.",
    href: "/business/storefront",
    icon: "05",
  },
  {
    title: "Delivery Zones",
    description: "Define the locations where you offer free delivery.",
    href: "/business/delivery-zones",
    icon: "06",
  },
  {
    title: "Reports",
    description: "Monitor sales, orders and business performance.",
    href: "/business/reports",
    icon: "07",
  },
  {
    title: "Business Settings",
    description: "Update your business profile and operating status.",
    href: "/business/settings",
    icon: "08",
  },
];

export default async function BusinessDashboardPage() {
  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  // Calculate the beginning of today in Kenya (UTC+3).
  const kenyaNow = new Date(Date.now() + 3 * 60 * 60 * 1000);
  kenyaNow.setUTCHours(0, 0, 0, 0);

  const kenyaDayStart = new Date(
    kenyaNow.getTime() - 3 * 60 * 60 * 1000
  ).toISOString();

  const [
    newOrdersResult,
    todayOrdersResult,
    productsResult,
    ridersResult,
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.businessId)
      .eq("status", "received"),

    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.businessId)
      .gte("created_at", kenyaDayStart),

    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.businessId)
      .eq("is_active", true),

    supabase
      .from("riders")
      .select("id", { count: "exact", head: true })
      .eq("business_id", business.businessId),
  ]);

  const statistics = [
    {
      label: "New orders",
      value: newOrdersResult.count ?? 0,
      description: "Awaiting business acceptance",
    },
    {
      label: "Orders today",
      value: todayOrdersResult.count ?? 0,
      description: "Orders received today (EAT)",
    },
    {
      label: "Products listed",
      value: productsResult.count ?? 0,
      description: "Active products in your store",
    },
    {
      label: "Registered riders",
      value: ridersResult.count ?? 0,
      description: "Riders registered to your business",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-green-700">
              GAS MARKET
            </p>

            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              {business.businessName}
            </h1>

            <p className="mt-2 text-gray-500">
              Business dashboard and management centre.
            </p>
          </div>

          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3">
            <p className="text-sm font-semibold text-green-800">
              {business.membershipRole === "super_admin"
                ? "Super Administrator"
                : business.membershipRole.charAt(0).toUpperCase() +
                  business.membershipRole.slice(1)}
            </p>
            <p className="mt-1 text-xs text-green-700">
              Business account active
            </p>
          </div>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statistics.map((statistic) => (
            <div
              key={statistic.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm font-medium text-gray-500">
                {statistic.label}
              </p>

              <p className="mt-3 text-3xl font-bold text-gray-900">
                {statistic.value.toLocaleString()}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                {statistic.description}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-10">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Manage your business
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Access your business operations and services.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sections.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="group rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-green-300 hover:shadow-md"
              >
                <span className="text-sm font-bold text-green-700">
                  {section.icon}
                </span>

                <h3 className="mt-4 font-bold text-gray-900 group-hover:text-green-700">
                  {section.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {section.description}
                </p>

                <p className="mt-5 text-sm font-semibold text-green-700">
                  Open section →
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}