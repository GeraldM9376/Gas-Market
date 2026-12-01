"use client";

import { useState } from "react";
import DashboardShell from "@/components/dashboard-shell";
import { superAdminNavigation } from "@/components/dashboard-navigation";

const customers = [
  {
    id: "empty",
    name: "No customer records",
    phone: "—",
    orders: 0,
    spending: 0,
    businesses: "—",
  },
];

export default function SuperAdminCustomersPage() {
  const [search, setSearch] = useState("");

  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.phone} ${customer.businesses}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <DashboardShell
      portalName="Super Admin"
      portalDescription="Platform administration"
      title="Customer Management"
      description="Review customer activity and order relationships across the marketplace."
      navigation={superAdminNavigation}
    >
      <section className="grid gap-5 sm:grid-cols-3">
        {[
          { label: "Total customers", value: "0" },
          { label: "Total customer orders", value: "0" },
          { label: "Customer spending", value: "KSh 0" },
        ].map((stat) => (
          <article
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {stat.value}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">
          <div>
            <h2 className="text-lg font-bold">Marketplace customers</h2>
            <p className="mt-1 text-sm text-slate-500">
              Customer records from all businesses.
            </p>
          </div>

          <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
            Database connection pending
          </span>
        </div>

        <div className="p-5">
          <label
            htmlFor="customer-search"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Search customers
          </label>
          <input
            id="customer-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, phone or business..."
            className="w-full max-w-md rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Phone number</th>
                <th className="px-6 py-4 font-semibold">Orders</th>
                <th className="px-6 py-4 font-semibold">Total spending</th>
                <th className="px-6 py-4 font-semibold">Businesses used</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td className="px-6 py-5 font-semibold text-slate-800">
                    {customer.name}
                  </td>
                  <td className="px-6 py-5 text-slate-500">
                    {customer.phone}
                  </td>
                  <td className="px-6 py-5 text-slate-600">
                    {customer.orders}
                  </td>
                  <td className="px-6 py-5 font-medium text-slate-800">
                    KSh {customer.spending.toLocaleString("en-KE")}
                  </td>
                  <td className="px-6 py-5 text-slate-500">
                    {customer.businesses}
                  </td>
                </tr>
              ))}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    No matching customer records.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 p-6">
          <p className="text-sm text-slate-500">
            Customer information, order history and spending summaries
            will be loaded from the database after integration.
          </p>
        </div>
      </section>
    </DashboardShell>
  );
}