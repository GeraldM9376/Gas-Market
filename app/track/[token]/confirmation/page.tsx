import { Suspense } from "react";
import DeliveryConfirmationClient from "./confirmation-client";

export const instant = false;

export default function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen p-8 text-sm text-gray-600">
          Loading delivery confirmation...
        </main>
      }
    >
      <DeliveryConfirmationClient params={params} />
    </Suspense>
  );
}