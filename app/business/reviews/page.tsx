"use client";

import { useMemo, useState } from "react";
import PageHeading from "@/components/page-heading";

type Review = {
  id: number;
  customer: string;
  rating: number;
  comment: string;
  date: string;
  response?: string;
};

const initialReviews: Review[] = [
  { id: 1, customer: "James Mwangi", rating: 5, comment: "The delivery was fast and the service was professional.", date: "Sample review · Recent" },
  { id: 2, customer: "Mary Wanjiku", rating: 4, comment: "Good service. The rider communicated before arriving.", date: "Sample review · Recent" },
  { id: 3, customer: "Peter Kamau", rating: 3, comment: "The order arrived, but later than expected.", date: "Sample review · Earlier" },
  { id: 4, customer: "Grace Njeri", rating: 5, comment: "Easy ordering process and helpful customer service.", date: "Sample review · Earlier" },
];

export default function BusinessReviewsPage() {
  const [reviews, setReviews] = useState(initialReviews);
  const [filter, setFilter] = useState("All");
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => {
    if (filter === "All") return reviews;
    if (filter === "Responded") return reviews.filter((review) => Boolean(review.response));
    if (filter === "Awaiting response") return reviews.filter((review) => !review.response);
    return reviews.filter((review) => review.rating === Number(filter));
  }, [reviews, filter]);

  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  function saveResponse(id: number) {
    const response = responses[id]?.trim();

    if (!response) {
      setNotice("Write a response before submitting.");
      return;
    }

    setReviews((current) =>
      current.map((review) =>
        review.id === id ? { ...review, response } : review
      )
    );

    setResponses((current) => ({ ...current, [id]: "" }));
    setNotice("Response saved in this demonstration.");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <PageHeading
          eyebrow="Customer experience"
          title="Reviews and feedback"
          description="Monitor customer ratings, read service feedback and prepare responses to reviews."
        />

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Average rating</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{average.toFixed(1)} / 5</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Total reviews</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{reviews.length}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Awaiting response</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {reviews.filter((review) => !review.response).length}
            </p>
          </div>
        </div>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">Customer feedback</h2>
              <p className="mt-1 text-sm text-gray-500">
                Review feedback and respond professionally.
              </p>
            </div>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm"
            >
              <option>All</option>
              <option>Awaiting response</option>
              <option>Responded</option>
              <option value="5">5-star reviews</option>
              <option value="4">4-star reviews</option>
              <option value="3">3-star reviews</option>
              <option value="2">2-star reviews</option>
              <option value="1">1-star reviews</option>
            </select>
          </div>

          <div className="mt-5 space-y-4">
            {filtered.map((review) => (
              <article key={review.id} className="rounded-lg border border-gray-200 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{review.customer}</h3>
                    <p className="mt-1 text-xs text-gray-500">{review.date}</p>
                  </div>
                  <span className="rounded-full bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-800">
                    {review.rating} / 5
                  </span>
                </div>

                <p className="mt-4 text-sm leading-6 text-gray-700">{review.comment}</p>

                {review.response ? (
                  <div className="mt-4 rounded-lg bg-gray-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Business response
                    </p>
                    <p className="mt-2 text-sm leading-6 text-gray-700">{review.response}</p>
                  </div>
                ) : (
                  <div className="mt-4">
                    <label htmlFor={`response-${review.id}`} className="mb-2 block text-sm font-medium text-gray-700">
                      Respond to this review
                    </label>
                    <textarea
                      id={`response-${review.id}`}
                      rows={3}
                      value={responses[review.id] ?? ""}
                      onChange={(event) =>
                        setResponses((current) => ({
                          ...current,
                          [review.id]: event.target.value,
                        }))
                      }
                      placeholder="Write a professional response..."
                      className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
                    />
                    <button
                      onClick={() => saveResponse(review.id)}
                      className="mt-3 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      Submit response
                    </button>
                  </div>
                )}
              </article>
            ))}

            {filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-500">
                No reviews match this filter.
              </p>
            )}
          </div>
        </section>

        {notice && (
          <div className="mt-5 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            {notice}
          </div>
        )}

        <p className="mt-5 text-xs text-gray-400">
          Sample reviews and local responses. Production reviews will be linked to completed orders and verified customer accounts or order tokens.
        </p>
      </div>
    </main>
  );
}