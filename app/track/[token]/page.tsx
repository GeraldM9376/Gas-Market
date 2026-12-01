export const instant = false;

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CancellationButton from "./cancellation-button";
import RiderLocation from "./rider-location";

type Props = {
  params: Promise<{ token: string }>;
};

const stages = [
  "received",
  "accepted",
  "rider_assigned",
  "picked_up",
  "on_the_way",
  "arriving",
  "delivered",
];

function readableStatus(status: string) {
  return status.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function TrackOrderPage({ params }: Props) {
  const { token } = await params;

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return <NotFound />;
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("track_guest_order", {
    p_tracking_token: token,
  });

  if (error || !data) return <NotFound />;

  const { data: riderLocation } = await supabase.rpc(
    "get_guest_rider_location",
    { p_tracking_token: token }
  );

  const currentIndex = stages.indexOf(data.status);
  const isTerminal = ["declined", "cancelled", "delivered"].includes(data.status);
  const canRequestCancellation = ["received", "accepted", "rider_assigned"].includes(data.status);

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <header>
        <Link href="/" className="text-sm text-blue-700 underline">Home</Link>
        <p className="mt-4 text-sm font-medium text-slate-500">Order tracking</p>
        <h1 className="text-3xl font-bold text-slate-900">
          Order #{data.order_number}
        </h1>
        <p className="mt-2 text-slate-600">{data.business_name}</p>
      </header>

      <section className="rounded-2xl border p-5">
        <p className="text-sm text-slate-500">Current order status</p>
        <p className="mt-1 text-2xl font-bold text-slate-900">
          {readableStatus(data.status)}
        </p>

        {data.status === "declined" && (
          <p className="mt-2 text-sm text-red-700">
            The business could not accept this order. Please contact the business.
          </p>
        )}
        {data.status === "cancellation_requested" && (
          <p className="mt-2 text-sm text-amber-700">
            Your cancellation request is waiting for the business to review it.
          </p>
        )}
        {data.status === "cancelled" && (
          <p className="mt-2 text-sm text-slate-600">This order has been cancelled.</p>
        )}
        {data.status === "delivered" && (
          <p className="mt-2 text-sm text-emerald-700">Your order has been delivered.</p>
        )}

        {!isTerminal && (
          <ol className="mt-6 space-y-4">
            {stages.map((stage, index) => (
              <li key={stage} className="flex items-center gap-3">
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  index <= currentIndex ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                }`}>
                  {index + 1}
                </span>
                <span className={index <= currentIndex ? "font-semibold text-slate-900" : "text-slate-500"}>
                  {readableStatus(stage)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      {["rider_assigned", "picked_up", "on_the_way", "arriving"].includes(data.status) && (
        <RiderLocation
          token={token}
          initialLocation={{
            available: Boolean(riderLocation?.available),
            message: String(riderLocation?.message ?? "Rider location is not available yet."),
            latitude: riderLocation?.latitude == null ? undefined : Number(riderLocation.latitude),
            longitude: riderLocation?.longitude == null ? undefined : Number(riderLocation.longitude),
            updatedAt: riderLocation?.updated_at ? String(riderLocation.updated_at) : undefined,
          }}
        />
      )}

      <section className="rounded-2xl border p-5">
        <h2 className="font-semibold text-slate-900">Order summary</h2>
        <div className="mt-4 space-y-3">
          {(data.items ?? []).map((item: {
            name: string;
            quantity: number;
            unit_price: number;
            line_total: number;
          }, index: number) => (
            <div key={`${item.name}-${index}`} className="flex justify-between gap-4 text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span>KSh {Number(item.line_total).toLocaleString("en-KE")}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between border-t pt-4 font-bold">
          <span>Total</span>
          <span>KSh {Number(data.total).toLocaleString("en-KE")}</span>
        </div>
        <p className="mt-2 text-sm text-slate-500">
          Payment: {readableStatus(data.payment_method)} · {readableStatus(data.payment_status)}
        </p>
        <p className="mt-1 text-sm text-emerald-700">Delivery is free.</p>
      </section>

      {canRequestCancellation && (
        <section className="rounded-2xl border p-5">
          <h2 className="font-semibold text-slate-900">Need to cancel?</h2>
          <p className="my-2 text-sm text-slate-600">
            Orders not yet accepted can be cancelled immediately. Once accepted or assigned, the business must review your request.
          </p>
          <CancellationButton token={token} />
        </section>
      )}

      {data.status === "delivered" && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <h2 className="font-semibold text-slate-900">How was your delivery?</h2>
          <p className="mt-2 text-sm text-slate-600">
            Your order has been delivered. Share your experience by rating the business.
          </p>
          <Link
            href={`/track/${token}/review`}
            className="mt-4 inline-flex rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
          >
            Rate your delivery
          </Link>
        </section>
      )}
      {(data.business_phone || data.business_whatsapp) && (
        <section className="rounded-2xl border p-5">
          <h2 className="font-semibold text-slate-900">Contact the business</h2>
          {data.business_phone && (
            <p className="mt-2 text-sm text-slate-700">Phone: {data.business_phone}</p>
          )}
          {data.business_whatsapp && (
            <a
              className="mt-3 inline-block rounded-xl border px-4 py-2 text-sm font-semibold"
              href={`https://wa.me/${String(data.business_whatsapp).replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
            >
              Contact on WhatsApp
            </a>
          )}
        </section>
      )}
    </main>
  );
}

function NotFound() {
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-bold">Order not found</h1>
      <p className="mt-2 text-slate-600">
        This tracking link is invalid or the order could not be found.
      </p>
    </main>
  );
}