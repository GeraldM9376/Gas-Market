export const instant = false;

import { requireRider } from "@/lib/auth/roles";
import RiderQrScanner from "./qr-scanner";
export default async function RiderScanPage() {
  await requireRider();

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">
          Scan delivery QR code
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Scan the customer's order tracking QR code to find your assigned delivery.
        </p>
      </header>

      <RiderQrScanner />
    </main>
  );
}