"use client";

import { useState } from "react";
import { setRiderAvailability } from "@/lib/rider/profile-actions";

export default function RiderAvailability({
  initialAvailable,
}: {
  initialAvailable: boolean;
}) {
  const [available, setAvailable] = useState(initialAvailable);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function updateAvailability() {
    setLoading(true);
    setMessage("");

    const next = !available;
    const result = await setRiderAvailability(next);

    if (result.success) {
      setAvailable(next);
    }

    setMessage(result.message);
    setLoading(false);
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-semibold text-gray-900">Delivery availability</h2>
        <p className="mt-1 text-sm text-gray-500">
          {available
            ? "Your business can assign new deliveries to you."
            : "You will not receive new delivery assignments."}
        </p>
        {message && (
          <p className="mt-2 text-sm text-gray-700">{message}</p>
        )}
      </div>

      <button
        type="button"
        onClick={updateAvailability}
        disabled={loading}
        className={`rounded-lg px-5 py-3 text-sm font-semibold text-white disabled:opacity-50 ${
          available
            ? "bg-gray-700 hover:bg-gray-800"
            : "bg-green-700 hover:bg-green-800"
        }`}
      >
        {loading
          ? "Updating..."
          : available
            ? "Go unavailable"
            : "Go available"}
      </button>
    </section>
  );
}