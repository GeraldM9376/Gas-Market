"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  addBusinessRider,
  setBusinessRiderAvailability,
} from "@/lib/business/rider-actions";

type Rider = {
  id: string;
  full_name: string;
  phone: string;
  vehicle_type: string | null;
  vehicle_registration: string | null;
  is_available: boolean;
  created_at: string;
  activeDeliveries: number;
};

export default function RiderManager({ riders }: { riders: Rider[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleType, setVehicleType] = useState("Motorcycle");
  const [vehicleRegistration, setVehicleRegistration] = useState("");

  const filteredRiders = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return riders;

    return riders.filter((rider) =>
      [
        rider.full_name,
        rider.phone,
        rider.vehicle_type ?? "",
        rider.vehicle_registration ?? "",
      ].some((value) => value.toLowerCase().includes(term))
    );
  }, [riders, search]);

  const availableCount = riders.filter((rider) => rider.is_available).length;
  const activeDeliveryCount = riders.reduce(
    (total, rider) => total + rider.activeDeliveries,
    0
  );

  function handleAddRider(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    startTransition(async () => {
      const result = await addBusinessRider({
        fullName,
        phone,
        vehicleType,
        vehicleRegistration,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(result.message);
      setFullName("");
      setPhone("");
      setVehicleRegistration("");
      router.refresh();
    });
  }

  function handleAvailability(rider: Rider) {
    setMessage("");
    setError("");

    startTransition(async () => {
      const result = await setBusinessRiderAvailability(
        rider.id,
        !rider.is_available
      );

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(result.message);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Registered riders</p>
          <p className="mt-2 text-3xl font-semibold">{riders.length}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Available riders</p>
          <p className="mt-2 text-3xl font-semibold">{availableCount}</p>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Active deliveries</p>
          <p className="mt-2 text-3xl font-semibold">{activeDeliveryCount}</p>
        </div>
      </div>

      {(message || error) && (
        <div
          role="status"
          className={`rounded-lg border p-3 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {error || message}
        </div>
      )}

      <section className="rounded-xl border bg-white p-5">
        <h2 className="text-lg font-semibold">Register a rider</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add a delivery rider to your business.
        </p>

        <form onSubmit={handleAddRider} className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Full name *
            <input
              required
              maxLength={100}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
              placeholder="Rider's full name"
            />
          </label>

          <label className="block text-sm font-medium">
            Phone number *
            <input
              required
              maxLength={25}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
              placeholder="07XXXXXXXX"
            />
          </label>

          <label className="block text-sm font-medium">
            Vehicle type
            <select
              value={vehicleType}
              onChange={(event) => setVehicleType(event.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
            >
              <option>Motorcycle</option>
              <option>Three-wheeler</option>
              <option>Van</option>
              <option>Pickup</option>
              <option>Other</option>
            </select>
          </label>

          <label className="block text-sm font-medium">
            Vehicle registration
            <input
              value={vehicleRegistration}
              onChange={(event) => setVehicleRegistration(event.target.value)}
              className="mt-1 w-full rounded-lg border px-3 py-2 font-normal"
              placeholder="e.g. KDA 123A"
            />
          </label>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {isPending ? "Saving..." : "Register rider"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Your riders</h2>
            <p className="text-sm text-gray-500">
              Manage rider availability and view active deliveries.
            </p>
          </div>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search riders..."
            className="rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        {filteredRiders.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500">
            {riders.length === 0
              ? "No riders registered yet. Add your first rider above."
              : "No riders match your search."}
          </div>
        ) : (
          <div className="mt-4 divide-y">
            {filteredRiders.map((rider) => (
              <div
                key={rider.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold">{rider.full_name}</p>
                  <p className="text-sm text-gray-500">{rider.phone}</p>
                  <p className="text-sm text-gray-500">
                    {[rider.vehicle_type, rider.vehicle_registration]
                      .filter(Boolean)
                      .join(" · ") || "Vehicle details not provided"}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {rider.activeDeliveries} active{" "}
                    {rider.activeDeliveries === 1 ? "delivery" : "deliveries"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      rider.is_available
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {rider.is_available ? "Available" : "Unavailable"}
                  </span>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleAvailability(rider)}
                    className="rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-50"
                  >
                    {rider.is_available ? "Set unavailable" : "Set available"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}