"use client";

import { useEffect, useRef, useState } from "react";
import { updateRiderGpsLocation } from "@/lib/rider/location-actions";

export default function LocationSharing() {
  const [sharing, setSharing] = useState(false);
  const [message, setMessage] = useState("Location sharing is off.");
  const [lastUpdated, setLastUpdated] = useState("");
  const watchId = useRef<number | null>(null);
  const lastSentAt = useRef(0);

  function stopSharing() {
    if (watchId.current !== null && "geolocation" in navigator) {
      navigator.geolocation.clearWatch(watchId.current);
    }

    watchId.current = null;
    setSharing(false);
    setMessage("Location sharing is off.");
  }

  function startSharing() {
    if (!navigator.geolocation) {
      setMessage("GPS is not supported by this browser.");
      return;
    }

    setMessage("Waiting for GPS permission and location...");

    watchId.current = navigator.geolocation.watchPosition(
      async (position) => {
        const now = Date.now();

        if (now - lastSentAt.current < 15000) return;
        lastSentAt.current = now;

        const result = await updateRiderGpsLocation(
          position.coords.latitude,
          position.coords.longitude
        );

        if (result.success) {
          setSharing(true);
          setMessage("Your location is being shared with customers tracking your active deliveries.");
          setLastUpdated(new Date().toLocaleTimeString("en-KE"));
        } else {
          setMessage(result.message);
        }
      },
      (error) => {
        const messages: Record<number, string> = {
          1: "Location permission was denied. Allow location access in your browser settings.",
          2: "Your device could not determine your location. Check GPS settings.",
          3: "GPS timed out. Try again in an area with a clearer signal.",
        };

        setMessage(messages[error.code] ?? "Unable to read your GPS location.");
        stopSharing();
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
        timeout: 20000,
      }
    );
  }

  useEffect(() => {
    return () => {
      if (watchId.current !== null && "geolocation" in navigator) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  return (
    <section className="space-y-4 rounded-xl border bg-white p-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Delivery GPS sharing</h2>
        <p className="mt-1 text-sm text-slate-600">
          Share your current location while you have an active delivery. Customers with that order's private tracking link can see your latest reported position.
        </p>
      </div>

      <p role="status" className="text-sm text-slate-700">{message}</p>

      {lastUpdated && (
        <p className="text-xs text-slate-500">Last update: {lastUpdated}</p>
      )}

      <div className="flex flex-wrap gap-3">
        {!sharing ? (
          <button
            type="button"
            onClick={startSharing}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Start sharing location
          </button>
        ) : (
          <button
            type="button"
            onClick={stopSharing}
            className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700"
          >
            Stop sharing
          </button>
        )}
      </div>

      <p className="text-xs text-slate-500">
        Keep this page open during delivery. GPS sharing requires an HTTPS connection and your browser's location permission.
      </p>
    </section>
  );
}