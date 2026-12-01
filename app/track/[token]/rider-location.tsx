"use client";

import { useState, useTransition } from "react";
import { getGuestDeliveryRoute } from "@/lib/customer/route-actions";

type Location = {
  available: boolean;
  message: string;
  latitude?: number;
  longitude?: number;
  updatedAt?: string;
};

export default function RiderLocation({
  token,
  initialLocation,
}: {
  token: string;
  initialLocation: Location;
}) {
  const [location, setLocation] = useState(initialLocation);
  const [route, setRoute] = useState<{
    available: boolean;
    message: string;
    distanceKm?: number;
    durationMinutes?: number;
    routeUrl?: string;
    updatedAt?: string;
  } | null>(null);

  const [isPending, startTransition] = useTransition();

  function refreshLocation() {
    startTransition(async () => {
      const result = await getGuestDeliveryRoute(token);

      if (result.available) {
        setRoute(result);
      } else {
        setRoute(result);
      }
    });
  }

  const mapUrl =
    location.available &&
    location.latitude !== undefined &&
    location.longitude !== undefined
      ? `https://www.openstreetmap.org/?mlat=${location.latitude}&mlon=${location.longitude}#map=16/${location.latitude}/${location.longitude}`
      : "";

  const embedUrl =
    location.available &&
    location.latitude !== undefined &&
    location.longitude !== undefined
      ? `https://www.openstreetmap.org/export/embed.html?bbox=${location.longitude - 0.01}%2C${location.latitude - 0.01}%2C${location.longitude + 0.01}%2C${location.latitude + 0.01}&layer=mapnik&marker=${location.latitude}%2C${location.longitude}`
      : "";

  return (
    <section className="space-y-4 rounded-2xl border bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">Rider location and route</h2>
          <p className="mt-1 text-sm text-slate-500">
            Latest GPS position shared by your assigned rider.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshLocation}
          disabled={isPending}
          className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50"
        >
          {isPending ? "Calculating..." : "Refresh route and ETA"}
        </button>
      </div>

      {embedUrl ? (
        <>
          <iframe
            title="Rider's latest GPS location"
            src={embedUrl}
            className="h-72 w-full rounded-xl border"
            loading="lazy"
            referrerPolicy="no-referrer"
          />

          <p className="text-xs text-slate-500">
            Rider GPS update:{" "}
            {location.updatedAt
              ? new Date(location.updatedAt).toLocaleString("en-KE")
              : "Time unavailable"}
          </p>

          <a
            href={mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded-lg border px-4 py-2 text-sm font-semibold text-blue-700"
          >
            View rider on map
          </a>
        </>
      ) : (
        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
          {location.message || "The rider has not shared a location yet."}
        </p>
      )}

      {route && (
        <div className="rounded-xl bg-slate-50 p-4">
          <h3 className="font-semibold text-slate-900">Driving estimate</h3>

          {route.available ? (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-slate-500">Road distance</p>
                <p className="text-xl font-bold text-slate-900">
                  {route.distanceKm?.toFixed(1)} km
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Estimated driving time</p>
                <p className="text-xl font-bold text-slate-900">
                  {route.durationMinutes} min
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-600">{route.message}</p>
          )}

          {route.routeUrl && (
            <a
              href={route.routeUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-sm font-semibold text-blue-700 underline"
            >
              Open driving directions
            </a>
          )}

          <p className="mt-3 text-xs text-slate-500">
            The estimate is based on the latest GPS positions and may change with traffic, road conditions or GPS accuracy. It is not a guaranteed arrival time.
          </p>
        </div>
      )}
    </section>
  );
}