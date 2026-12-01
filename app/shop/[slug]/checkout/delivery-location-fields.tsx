"use client";

import { useState } from "react";

export default function DeliveryLocationFields() {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [message, setMessage] = useState(
    "Your delivery location is required to check service coverage."
  );
  const [loading, setLoading] = useState(false);

  function captureLocation() {
    if (!navigator.geolocation) {
      setMessage("Location sharing is not supported by this browser.");
      return;
    }

    setLoading(true);
    setMessage("Finding your delivery location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(String(position.coords.latitude));
        setLongitude(String(position.coords.longitude));
        setMessage("Location captured. We will check whether delivery is available.");
        setLoading(false);
      },
      (error) => {
        setMessage(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was denied. Enable location access to continue."
            : "Could not get your location. Please try again."
        );
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }

  return (
    <section className="space-y-3 rounded-xl border p-4">
      <div>
        <h3 className="font-semibold text-slate-900">Delivery location</h3>
        <p className="mt-1 text-sm text-slate-600">
          Share your location so we can confirm that this business delivers to your area.
        </p>
      </div>

      <button
        type="button"
        onClick={captureLocation}
        disabled={loading}
        className="rounded-lg border px-4 py-2 font-medium disabled:opacity-50"
      >
        {loading ? "Getting location..." : latitude ? "Refresh my location" : "Share my location"}
      </button>

      <p role="status" className="text-sm text-slate-600">{message}</p>

      {latitude && longitude && (
        <p className="text-xs text-emerald-700">
          Location captured successfully.
        </p>
      )}

      <input type="hidden" name="deliveryLatitude" value={latitude} />
      <input type="hidden" name="deliveryLongitude" value={longitude} />
    </section>
  );
}