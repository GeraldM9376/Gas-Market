"use client";

import { useMemo, useState } from "react";
import PageHeading from "@/components/page-heading";

type Customer = {
  id: number;
  name: string;
  phone: string;
  location: string;
  orders: number;
  spent: number;
  status: string;
};

const initialCustomers: Customer[] = [
  { id: 1, name: "James Mwangi", phone: "0712 345 678", location: "Kutus", orders: 8, spent: 12400, status: "Active" },
  { id: 2, name: "Mary Wanjiku", phone: "0722 456 789", location: "Kerugoya", orders: 5, spent: 8600, status: "Active" },
  { id: 3, name: "Peter Kamau", phone: "0701 222 333", location: "Kagumo", orders: 2, spent: 3800, status: "Active" },
  { id: 4, name: "Grace Njeri", phone: "0799 111 222", location: "Kutus", orders: 1, spent: 1900, status: "New" },
];

export default function BusinessCustomersPage() {
  const [customers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    return customers.filter((customer) =>
      [customer.name, customer.phone, customer.location]
        .some((value) => value.toLowerCase().includes(term))
    );
  }, [customers, search]);

  const totalOrders = customers.reduce((sum, customer) => sum + customer.orders, 0);
  const totalSpent = customers.reduce((sum, customer) => sum + customer.spent, 0);

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <PageHeading
          eyebrow="Business relationships"
          title="Customers"
          description="View customer contact details, delivery locations and order activity for your business."
        />

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total customers", value: customers.length },
            { label: "Orders placed", value: totalOrders },
            { label: "Customer sales", value: `KSh ${totalSpent.toLocaleString("en-KE")}` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">Customer directory</h2>
              <p className="mt-1 text-sm text-gray-500">
                Search customers by name, phone number or location.
              </p>
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customers"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm sm:max-w-xs"
            />
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Phone</th>
                  <th className="py-3 pr-4">Location</th>
                  <th className="py-3 pr-4">Orders</th>
                  <th className="py-3 pr-4">Total spent</th>
                  <th className="py-3">Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((customer) => (
                  <tr key={customer.id} className="border-b border-gray-100">
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-gray-900">{customer.name}</p>
                      <span className="text-xs text-gray-500">{customer.status}</span>
                    </td>
                    <td className="py-4 pr-4 text-gray-600">{customer.phone}</td>
                    <td className="py-4 pr-4 text-gray-600">{customer.location}</td>
                    <td className="py-4 pr-4 text-gray-600">{customer.orders}</td>
                    <td className="py-4 pr-4 font-medium text-gray-900">
                      KSh {customer.spent.toLocaleString("en-KE")}
                    </td>
                    <td className="py-4">
                      <button
                        onClick={() => setSelected(customer)}
                        className="font-semibold text-blue-700 hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500">No matching customers found.</p>
            )}
          </div>
        </section>

        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{selected.name}</h2>
                  <p className="mt-1 text-sm text-gray-500">Customer information</p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600"
                >
                  Close
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  ["Phone number", selected.phone],
                  ["Delivery location", selected.location],
                  ["Orders placed", String(selected.orders)],
                  ["Total spent", `KSh ${selected.spent.toLocaleString("en-KE")}`],
                  ["Customer status", selected.status],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 border-b border-gray-100 pb-3">
                    <span className="text-sm text-gray-500">{label}</span>
                    <span className="text-right text-sm font-medium text-gray-900">{value}</span>
                  </div>
                ))}
              </div>

              <a
                href={`tel:${selected.phone.replace(/\s/g, "")}`}
                className="mt-6 block rounded-lg bg-gray-900 px-4 py-3 text-center text-sm font-semibold text-white"
              >
                Call customer
              </a>
            </div>
          </div>
        )}

        <p className="mt-5 text-xs text-gray-400">
          Sample customer records. Production customer information will be scoped to the authenticated business.
        </p>
      </div>
    </main>
  );
}