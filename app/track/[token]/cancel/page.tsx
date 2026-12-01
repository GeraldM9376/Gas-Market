import { Suspense } from "react";
import CancelOrderClient from "./cancel-order-client";

export const instant = false;

export default function CancelOrderPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen p-8 text-sm text-slate-600">
          Loading cancellation form...
        </main>
      }
    >
      <CancelOrderClient params={params} />
    </Suspense>
  );
}