"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { submitGuestReview } from "@/lib/customer/review-actions";

type Props = {
  trackingToken: string;
};

export default function ReviewClient({ trackingToken }: Props) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    startTransition(async () => {
      const result = await submitGuestReview(
        trackingToken,
        rating,
        comment
      );

      setMessage(result.message);

      if (result.success) {
        setSubmitted(true);
      }
    });
  }

  if (submitted) {
    return (
      <section className="rounded-2xl border bg-white p-7 text-center shadow-sm">
        <div className="text-3xl" aria-hidden="true">Thank you</div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Review submitted
        </h1>
        <p className="mt-2 text-slate-600">{message}</p>
        <Link
          href={`/track/${trackingToken}`}
          className="mt-6 inline-flex rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white"
        >
          Back to order tracking
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">
        Rate your delivery
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Tell us about your experience. Reviews are accepted only for delivered orders.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <fieldset>
          <legend className="mb-3 font-medium text-slate-900">
            Your rating
          </legend>

          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                onClick={() => setRating(value)}
                className={`rounded-lg border px-4 py-3 font-semibold ${
                  rating === value
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-300 text-slate-700"
                }`}
              >
                {value}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            1 = Poor, 5 = Excellent
          </p>
        </fieldset>

        <div>
          <label
            htmlFor="review-comment"
            className="mb-2 block font-medium text-slate-900"
          >
            Your comments (optional)
          </label>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            maxLength={2000}
            rows={5}
            placeholder="How was the product and delivery service?"
            className="w-full rounded-lg border border-slate-300 p-3 text-slate-900 outline-none focus:border-slate-900"
          />
          <p className="mt-1 text-right text-xs text-slate-500">
            {comment.length}/2000
          </p>
        </div>

        {message && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Submitting..." : "Submit review"}
        </button>
      </form>

      <Link
        href={`/track/${trackingToken}`}
        className="mt-5 inline-block text-sm text-blue-700 underline"
      >
        Back to order tracking
      </Link>
    </section>
  );
}