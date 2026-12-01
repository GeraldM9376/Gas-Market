"use client";

import { useMemo, useState } from "react";
import PageHeading from "@/components/page-heading";

type Activity = {
  id: number;
  action: string;
  description: string;
  user: string;
  category: string;
  time: string;
};

const sampleActivities: Activity[] = [
  { id: 1, action: "Order received", description: "Order GM-2048 was submitted.", user: "Business system", category: "Orders", time: "Sample · 5 minutes ago" },
  { id: 2, action: "Stock updated", description: "13kg Gas Refill stock was adjusted.", user: "Business owner", category: "Inventory", time: "Sample · 25 minutes ago" },
  { id: 3, action: "Rider registered", description: "A new delivery rider was added.", user: "Business owner", category: "Riders", time: "Sample · 1 hour ago" },
  { id: 4, action: "Product price changed", description: "A product selling price was updated.", user: "Business owner", category: "Products", time: "Sample · Yesterday" },
  { id: 5, action: "Store settings updated", description: "Business operating information was edited.", user: "Business owner", category: "Settings", time: "Sample · Yesterday" },
];

export default function BusinessActivityPage() {
  const [activities] = useState(sampleActivities);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return activities.filter((activity) => {
      const matchesCategory = filter === "All" || activity.category === filter;
      const term = search.toLowerCase().trim();
      const matchesSearch = [
        activity.action,
        activity.description,
        activity.user,
        activity.category,
      ].some((value) => value.toLowerCase().includes(term));

      return matchesCategory && matchesSearch;
    });
  }, [activities, filter, search]);

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <PageHeading
          eyebrow="Business oversight"
          title="Activity history"
          description="Review important actions and operational events recorded for your business."
        />

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="activitySearch" className="mb-2 block text-sm font-medium text-gray-700">
                Search activity
              </label>
              <input
                id="activitySearch"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search actions, users or descriptions"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="activityCategory" className="mb-2 block text-sm font-medium text-gray-700">
                Activity category
              </label>
              <select
                id="activityCategory"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm"
              >
                <option>All</option>
                <option>Orders</option>
                <option>Inventory</option>
                <option>Riders</option>
                <option>Products</option>
                <option>Settings</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="font-semibold text-gray-900">Recorded activities</h2>
            <span className="text-xs text-gray-500">{filtered.length} records</span>
          </div>

          <div className="mt-5 space-y-5">
            {filtered.map((activity) => (
              <article key={activity.id} className="relative border-l-2 border-gray-200 pl-5">
                <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-gray-500" />
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{activity.action}</h3>
                    <p className="mt-1 text-sm leading-6 text-gray-600">
                      {activity.description}
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      Performed by: {activity.user}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                      {activity.category}
                    </span>
                    <span className="text-xs text-gray-400">{activity.time}</span>
                  </div>
                </div>
              </article>
            ))}

            {filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500">
                No matching activity records found.
              </p>
            )}
          </div>
        </section>

        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm leading-6 text-amber-900">
            Production audit records must be generated on the server and protected
            from editing or deletion by ordinary business users. This page currently
            displays sample records only.
          </p>
        </div>
      </div>
    </main>
  );
}