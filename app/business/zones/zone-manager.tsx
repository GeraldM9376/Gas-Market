"use client";

import { useState, useTransition } from "react";
import {
  addServiceZone,
  changeServiceZoneStatus,
  deleteServiceZone,
} from "@/lib/business/zone-actions";

type Zone = {
  id: string;
  zone_name: string;
  centre_latitude: number;
  centre_longitude: number;
  radius_km: number;
  is_active: boolean;
};

export default function ZoneManager({ zones }: { zones: Zone[] }) {
  const [name, setName] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [radius, setRadius] = useState("10");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    startTransition(async () => {
      const result = await addServiceZone({
        name,
        latitude: Number(latitude),
        longitude: Number(longitude),
        radiusKm: Number(radius),
      });

      setMessage(result.message);
      if (result.success) {
        setName("");
        setLatitude("");
        setLongitude("");
        setRadius("10");
        window.location.reload();
      }
    });
  }

  function toggle(zone: Zone) {
    startTransition(async () => {
      const result = await changeServiceZoneStatus(zone.id, !zone.is_active);
      setMessage(result.message);
      if (result.success) window.location.reload();
    });
  }

  function remove(zone: Zone) {
    if (!window.confirm(`Delete delivery zone "${zone.zone_name}"?`)) return;

    startTransition(async () => {
      const result = await deleteServiceZone(zone.id);
      setMessage(result.message);
      if (result.success) window.location.reload();
    });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-2">
        <h2 className="md:col-span-2 text-lg font-semibold">Add a delivery zone</h2>

        <input
          required
          minLength={2}
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Zone name, e.g. Kutus Town"
          className="rounded-lg border px-3 py-2 md:col-span-2"
        />

        <input
          required
          type="number"
          min="-90"
          max="90"
          step="any"
          value={latitude}
          onChange={(event) => setLatitude(event.target.value)}
          placeholder="Centre latitude"
          className="rounded-lg border px-3 py-2"
        />

        <input
          required
          type="number"
          min="-180"
          max="180"
          step="any"
          value={longitude}
          onChange={(event) => setLongitude(event.target.value)}
          placeholder="Centre longitude"
          className="rounded-lg border px-3 py-2"
        />

        <input
          required
          type="number"
          min="0.1"
          max="200"
          step="0.1"
          value={radius}
          onChange={(event) => setRadius(event.target.value)}
          placeholder="Radius in kilometres"
          className="rounded-lg border px-3 py-2"
        />

        <p className="text-sm text-slate-500 md:col-span-2">
          Enter the latitude and longitude of the centre of the area you serve.
          You can obtain these from a map. Delivery fee is currently KSh 0.
        </p>

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white disabled:opacity-50 md:col-span-2"
        >
          {pending ? "Saving..." : "Add delivery zone"}
        </button>

        {message && (
          <p role="status" className="text-sm text-slate-600 md:col-span-2">
            {message}
          </p>
        )}
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Configured zones</h2>

        {zones.length === 0 ? (
          <p className="rounded-xl border p-5 text-sm text-slate-500">
            No delivery zones configured yet.
          </p>
        ) : (
          zones.map((zone) => (
            <article key={zone.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4">
              <div>
                <h3 className="font-semibold text-slate-900">{zone.zone_name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Radius: {Number(zone.radius_km)} km · Fee: KSh 0
                </p>
                <p className="text-xs text-slate-400">
                  Centre: {Number(zone.centre_latitude).toFixed(5)}, {Number(zone.centre_longitude).toFixed(5)}
                </p>
                <p className={`mt-1 text-xs font-semibold ${zone.is_active ? "text-emerald-700" : "text-slate-500"}`}>
                  {zone.is_active ? "Active" : "Inactive"}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => toggle(zone)}
                  className="rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50"
                >
                  {zone.is_active ? "Deactivate" : "Activate"}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => remove(zone)}
                  className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}