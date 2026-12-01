"use client";

import { useMemo, useState } from "react";
import PageHeading from "@/components/page-heading";

type StockItem = {
  id: number;
  name: string;
  size: string;
  stock: number;
  minimum: number;
  unit: string;
};

const initialStock: StockItem[] = [
  { id: 1, name: "6kg Gas Cylinder", size: "6kg", stock: 25, minimum: 5, unit: "cylinders" },
  { id: 2, name: "13kg Gas Cylinder", size: "13kg", stock: 18, minimum: 5, unit: "cylinders" },
  { id: 3, name: "6kg Gas Refill", size: "6kg", stock: 40, minimum: 10, unit: "refills" },
  { id: 4, name: "13kg Gas Refill", size: "13kg", stock: 12, minimum: 10, unit: "refills" },
];

export default function InventoryHistoryPage() {
  const [stock, setStock] = useState(initialStock);
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [movementType, setMovementType] = useState("Restock");
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState("");
  const [history, setHistory] = useState([
    { id: 1, item: "13kg Gas Refill", type: "Restock", quantity: 10, date: "Sample record" },
    { id: 2, item: "6kg Gas Cylinder", type: "Stock adjustment", quantity: -2, date: "Sample record" },
    { id: 3, item: "6kg Gas Refill", type: "Order fulfilment", quantity: -3, date: "Sample record" },
  ]);

  const filteredStock = useMemo(
    () => stock.filter((item) => item.name.toLowerCase().includes(search.toLowerCase())),
    [stock, search]
  );

  const totalUnits = stock.reduce((sum, item) => sum + item.stock, 0);
  const lowStock = stock.filter((item) => item.stock <= item.minimum).length;

  function recordMovement() {
    const amount = Number(quantity);

    if (!selectedItem || !Number.isInteger(amount) || amount <= 0) {
      return;
    }

    const item = stock.find((entry) => entry.id === selectedItem);
    if (!item) return;

    const change = movementType === "Restock" ? amount : -amount;

    if (item.stock + change < 0) return;

    setStock((current) =>
      current.map((entry) =>
        entry.id === selectedItem
          ? { ...entry, stock: entry.stock + change }
          : entry
      )
    );

    setHistory((current) => [
      {
        id: Date.now(),
        item: item.name,
        type: movementType,
        quantity: change,
        date: new Date().toLocaleString(),
      },
      ...current,
    ]);

    setSelectedItem(null);
    setQuantity("1");
    setReason("");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <PageHeading
          eyebrow="Business operations"
          title="Inventory and stock"
          description="Monitor available cylinders, track stock movements and identify items that need restocking."
        />

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total stock units", value: totalUnits },
            { label: "Product categories", value: stock.length },
            { label: "Low-stock items", value: lowStock },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">Current stock levels</h2>
              <p className="mt-1 text-sm text-gray-500">
                Review available quantities and minimum stock levels.
              </p>
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search inventory"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm sm:max-w-xs"
            />
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">Size</th>
                  <th className="py-3 pr-4">Available stock</th>
                  <th className="py-3 pr-4">Minimum level</th>
                  <th className="py-3">Stock status</th>
                </tr>
              </thead>
              <tbody>
                {filteredStock.map((item) => {
                  const isLow = item.stock <= item.minimum;

                  return (
                    <tr key={item.id} className="border-b border-gray-100">
                      <td className="py-4 pr-4 font-medium text-gray-900">{item.name}</td>
                      <td className="py-4 pr-4 text-gray-600">{item.size}</td>
                      <td className="py-4 pr-4 font-semibold text-gray-900">
                        {item.stock} {item.unit}
                      </td>
                      <td className="py-4 pr-4 text-gray-600">
                        {item.minimum} {item.unit}
                      </td>
                      <td className="py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isLow ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
                        }`}>
                          {isLow ? "Restock required" : "In stock"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Record stock movement</h2>
          <p className="mt-1 text-sm text-gray-500">
            Record incoming stock or manual stock adjustments.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="stockItem" className="mb-2 block text-sm font-medium text-gray-700">
                Product
              </label>
              <select
                id="stockItem"
                value={selectedItem ?? ""}
                onChange={(event) => setSelectedItem(Number(event.target.value) || null)}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              >
                <option value="">Select product</option>
                {stock.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="movementType" className="mb-2 block text-sm font-medium text-gray-700">
                Movement type
              </label>
              <select
                id="movementType"
                value={movementType}
                onChange={(event) => setMovementType(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              >
                <option>Restock</option>
                <option>Stock adjustment</option>
              </select>
            </div>

            <div>
              <label htmlFor="stockQuantity" className="mb-2 block text-sm font-medium text-gray-700">
                Quantity
              </label>
              <input
                id="stockQuantity"
                type="number"
                min="1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="stockReason" className="mb-2 block text-sm font-medium text-gray-700">
                Reason (optional)
              </label>
              <input
                id="stockReason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Movement notes"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              />
            </div>
          </div>

          <button
            onClick={recordMovement}
            disabled={!selectedItem || !Number.isInteger(Number(quantity)) || Number(quantity) <= 0}
            className="mt-5 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Record stock movement
          </button>
        </section>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Stock movement history</h2>

          <div className="mt-4 space-y-3">
            {history.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{entry.item}</p>
                  <p className="mt-1 text-xs text-gray-500">{entry.type} · {entry.date}</p>
                </div>
                <span className={`text-sm font-semibold ${
                  entry.quantity > 0 ? "text-green-700" : "text-red-700"
                }`}>
                  {entry.quantity > 0 ? "+" : ""}{entry.quantity}
                </span>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-5 text-xs text-gray-400">
          Demonstration data. Production inventory movements will be stored with user, business, order and timestamp references.
        </p>
      </div>
    </main>
  );
}