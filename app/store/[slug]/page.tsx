import { Suspense } from "react";
import StoreClient from "./store-client";

export const instant = false;

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen p-8 text-sm text-gray-600">
          Loading storefront...
        </main>
      }
    >
      <StoreClient params={params} />
    </Suspense>
  );
}