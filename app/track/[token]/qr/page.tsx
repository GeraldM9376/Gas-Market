export const instant = false;

import Link from "next/link";
import OrderQRCode from "../qr-code";

export const metadata = {
  title: "Order QR Code | Gas Market",
};

export default async function OrderQRCodePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return (
      <main className="mx-auto max-w-lg p-6">
        <h1 className="text-xl font-bold">Invalid tracking link</h1>
        <p className="mt-2 text-sm text-slate-600">
          Check the tracking link and try again.
        </p>
      </main>
    );
  }

  const trackingUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/track/${token}`;

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-5 p-6 text-center">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Your order QR code
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Scan this code to open your private Gas Market order tracking page.
        </p>
      </div>

      <OrderQRCode value={trackingUrl} />

      <Link
        href={`/track/${token}`}
        className="text-sm font-semibold text-blue-700 underline"
      >
        Return to order tracking
      </Link>

      <p className="max-w-sm text-xs text-amber-800">
        Keep this QR code private. Anyone who scans it can access the order's
        tracking information. It does not replace the delivery confirmation code.
      </p>
    </main>
  );
}