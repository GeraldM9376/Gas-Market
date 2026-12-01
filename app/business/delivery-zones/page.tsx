"use client";

import { useState } from "react";
import PageHeading from "@/components/page-heading";

type Zone = {
  id: number;
  name: string;
  description: string;
  active: boolean;
};

const initialZones: Zone[] = [
  { id: 1, name: "Kutus", description: "Central Kutus and nearby residential areas", active: true },
  { id: 2, name: "Kerugoya", description: "Kerugoya town and surrounding estates", active: true },
  { id: 3, name: "Kianyaga", description: "Kianyaga and nearby locations", active: false },
];

export default function DeliveryZonesPage() {
  const [zones, setZones] = useState(initialZones);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [notice, setNotice] = useState("");

  function addZone() {
    if (!name.trim()) {
      setNotice("Enter a delivery zone name.");
      return;
    }

    if (zones.some((zone) => zone.name.toLowerCase() === name.trim().toLowerCase())) {
      setNotice("This delivery zone already exists.");
      return;
    }

    setZones((current) => [
      ...current,
      {
        id: Math.max(0, ...current.map((zone) => zone.id)) + 1,
        name: name.trim(),
        description: description.trim() || "No additional coverage details provided.",
        active: true,
      },
    ]);

    setName("");
    setDescription("");
    setNotice("Delivery zone added to the demonstration.");
  }

  function toggleZone(id: number) {
    setZones((current) =>
      current.map((zone) =>
        zone.id === id ? { ...zone, active: !zone.active } : zone
      )
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <PageHeading
          eyebrow="Business operations"
          title="Delivery coverage"
          description="Define the locations your business serves and control where customers can place delivery orders."
        />

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total zones", value: zones.length },
            { label: "Active zones", value: zones.filter((zone) => zone.active).length },
            { label: "Inactive zones", value: zones.filter((zone) => !zone.active).length },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Service coverage</h2>
          <p className="mt-1 text-sm leading-6 text-gray-500">
            Customers should only be able to order when their delivery location
            falls within an active service area. Delivery is free in all eligible zones.
          </p>

          <div className="mt-5 space-y-3">
            {zones.map((zone) => (
              <article key={zone.id} className="flex flex-col gap-4 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{zone.name}</h3>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      zone.active
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}>
                      {zone.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">{zone.description}</p>
                  <p className="mt-1 text-xs font-medium text-green-700">
                    Delivery charge: Free
                  </p>
                </div>

                <button
                  onClick={() => toggleZone(zone.id)}
                  className={`rounded-lg px-4 py-2.5 text-sm font-semibold ${
                    zone.active
                      ? "border border-red-200 text-red-700 hover:bg-red-50"
                      : "bg-gray-900 text-white hover:bg-gray-800"
                  }`}
                >
                  {zone.active ? "Deactivate zone" : "Activate zone"}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Add a delivery zone</h2>
          <p className="mt-1 text-sm text-gray-500">
            Add a town, estate or defined service area.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="zoneName" className="mb-2 block text-sm font-medium text-gray-700">
                Zone name
              </label>
              <input
                id="zoneName"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Kagumo"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="zoneDescription" className="mb-2 block text-sm font-medium text-gray-700">
                Coverage description
              </label>
              <input
                id="zoneDescription"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the area covered"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              />
            </div>
          </div>

          <button
            onClick={addZone}
            className="mt-5 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Add delivery zone
          </button>
        </section>

        <section className="mt-7 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <h2 className="font-semibold text-blue-900">Customer location policy</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-blue-800">
            <li>Customers can order from active delivery zones.</li>
            <li>Locations outside coverage should be told that delivery is unavailable.</li>
            <li>Customers outside coverage can be directed to contact the business.</li>
            <li>Delivery remains free; zones are used for availability, not delivery pricing.</li>
          </ul>
        </section>

        {notice && (
          <div className="mt-5 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            {notice}
          </div>
        )}

        <p className="mt-5 text-xs text-gray-400">
          Demonstration coverage settings. Geographic boundaries, address validation and customer availability checks will be connected to the backend and mapping service.
        </p>
      </div>
    </main>
  );
}