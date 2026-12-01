export const instant = false;

import { notFound } from "next/navigation";
import ReviewClient from "./review-client";

type Props = {
  params: Promise<{ token: string }>;
};

export default async function ReviewPage({ params }: Props) {
  const { token } = await params;

  if (!/^[0-9a-f]{64}$/i.test(token)) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <ReviewClient trackingToken={token} />
    </main>
  );
}