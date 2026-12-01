"use client";

import { useMemo, useState } from "react";
import PageHeading from "@/components/page-heading";

const sampleOrders = [
  { id: "GM-2048", customer: "James Mwangi", product: "13kg Gas Refill", amount: 1900, status: "Delivered", date: "2026-11-29" },
  { id: "GM-2047", customer: "Mary Wanjiku", product: "6kg Gas Refill", amount: 850, status: "Delivered", date: "2026-11-29" },
  { id: "GM-2046", customer: "Peter Kamau", product: "13kg Gas Refill", amount: 1900, status: "On the way", date: "2026-11-28" },
  { id: "GM-2045", customer: "Grace Njeri", product: "New 6kg Cylinder", amount: 2800, status: "Cancelled", date: "2026-11-28" },
  { id: "GM-2044", customer: "David Maina", product: "6kg Gas Refill", amount: 850, status: "Delivered", date: "2026-11-27" },
  { id: "GM-2043", customer: "Anne Wanjiru", product: "13kg Gas Refill", amount: 1900, status: "Delivered", date: "2026-11-26" },
];

export default function BusinessReportsPage() {
  const [period, setPeriod] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();

    return sampleOrders.filter((order) => {
      const matchesSearch = [
        order.id,
        order.customer,
        order.product,
        order.status,
      ].some((value) => value.toLowerCase().includes(term));

      const matchesPeriod =
        period === "All" ||
        (period === "Latest 2 days" && order.date >= "2026-11-28") ||
        (period === "Latest 7 days" && order.date >= "2026-11-24");

      return matchesSearch && matchesPeriod;
    });
  }, [period, search]);

  const deliveredOrders = filtered.filter((order) => order.status === "Delivered");
  const deliveredSales = deliveredOrders.reduce((sum, order) => sum + order.amount, 0);
  const cancelledOrders = filtered.filter((order) => order.status === "Cancelled").length;
  const averageOrder = deliveredOrders.length
    ? deliveredSales / deliveredOrders.length
    : 0;

  const productTotals = useMemo(() => {
    const totals = new Map<string, number>();

    deliveredOrders.forEach((order) => {
      totals.set(order.product, (totals.get(order.product) ?? 0) + 1);
    });

    return Array.from(totals.entries()).sort((a, b) => b[1] - a[1]);
  }, [deliveredOrders]);

  function exportCsv() {
    const rows = [
      ["Order reference", "Customer", "Product", "Amount KSh", "Status", "Date"],
      ...filtered.map((order) => [
        order.id,
        order.customer,
        order.product,
        String(order.amount),
        order.status,
        order.date,
      ]),
    ];

    const csv = rows
      .map((row) => row.map((value) => `"${value.replace(/"/g, '""')}"`).join(","))
      .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "business-orders-report.csv";
    anchor.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <PageHeading
          eyebrow="Business performance"
          title="Reports and analytics"
          description="Review sales from delivered orders, order performance and product demand."
          action={
            <button
              onClick={exportCsv}
              className="rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Export CSV
            </button>
          }
        />

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">Report filters</h2>
              <p className="mt-1 text-sm text-gray-500">
                Filter the demonstration order records.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-3 text-sm"
              >
                <option>All</option>
                <option>Latest 2 days</option>
                <option>Latest 7 days</option>
              </select>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search orders"
                className="rounded-lg border border-gray-300 px-3 py-3 text-sm"
              />
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Orders in report", value: filtered.length },
            { label: "Delivered orders", value: deliveredOrders.length },
            { label: "Delivered sales", value: `KSh ${deliveredSales.toLocaleString("en-KE")}` },
            { label: "Average delivered order", value: `KSh ${Math.round(averageOrder).toLocaleString("en-KE")}` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold text-gray-900">Order outcomes</h2>
            <p className="mt-1 text-sm text-gray-500">Status breakdown for the selected records.</p>

            <div className="mt-5 space-y-4">
              {[
                { label: "Delivered", count: deliveredOrders.length },
                { label: "In progress", count: filtered.filter((order) => order.status === "On the way").length },
                { label: "Cancelled", count: cancelledOrders },
              ].map((item) => {
                const percentage = filtered.length
                  ? (item.count / filtered.length) * 100
                  : 0;

                return (
                  <div key={item.label}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-gray-600">{item.label}</span>
                      <span className="font-semibold text-gray-900">{item.count}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-gray-800"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="font-semibold text-gray-900">Product demand</h2>
            <p className="mt-1 text-sm text-gray-500">Delivered order quantities by product.</p>

            <div className="mt-5 space-y-4">
              {productTotals.length ? productTotals.map(([product, count]) => (
                <div key={product} className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3 last:border-0">
                  <span className="text-sm text-gray-700">{product}</span>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-900">
                    {count} orders
                  </span>
                </div>
              )) : (
                <p className="py-5 text-sm text-gray-500">No delivered product records for this filter.</p>
              )}
            </div>
          </section>
        </div>

        <section className="mt-5 rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Order report</h2>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                  <th className="py-3 pr-4">Reference</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100">
                    <td className="py-4 pr-4 font-medium text-gray-900">{order.id}</td>
                    <td className="py-4 pr-4 text-gray-600">{order.customer}</td>
                    <td className="py-4 pr-4 text-gray-600">{order.product}</td>
                    <td className="py-4 pr-4 font-medium text-gray-900">
                      KSh {order.amount.toLocaleString("en-KE")}
                    </td>
                    <td className="py-4 pr-4 text-gray-600">{order.status}</td>
                    <td className="py-4 text-gray-500">{order.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500">
                No orders match your report filters.
              </p>
            )}
          </div>
        </section>

        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm leading-6 text-amber-900">
            These are sample records for interface development. Production reports
            will calculate from actual database orders. Sales figures will use
            delivered orders and must not be treated as verified profit.
          </p>
        </div>
      </div>
    </main>
  );
}