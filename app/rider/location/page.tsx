export const instant = false;

import Link from "next/link";
import { requireRider } from "@/lib/auth/roles";
import LocationSharing from "./location-sharing";

export default async function RiderLocationPage() {
  await requireRider();

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <header>
        <Link href="/rider/dashboard" className="text-sm text-blue-700 underline">
          Back to rider dashboard
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          GPS location
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage location sharing for your active deliveries.
        </p>
      </header>

      <LocationSharing />
    </main>
  );
}