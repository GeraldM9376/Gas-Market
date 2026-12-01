"use client";

import { useState } from "react";
import { createRiderInvitation } from "@/lib/business/rider-invitation-actions";

type Rider = {
  id: string;
  full_name: string;
  phone: string;
};

export default function RiderInvitationForm({ riders }: { riders: Rider[] }) {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(formData: FormData) {
    setLoading(true);
    setError("");
    setToken("");

    try {
      const result = await createRiderInvitation(formData);
      setToken(result.token);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not create invitation.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form action={submit} className="space-y-4 rounded-xl border bg-white p-5">
      <div>
        <label htmlFor="rider_id" className="mb-2 block text-sm font-medium">
          Rider
        </label>
        <select
          id="rider_id"
          name="rider_id"
          required
          disabled={!riders.length || loading}
          className="w-full rounded-lg border px-3 py-3"
        >
          <option value="">Select a rider</option>
          {riders.map((rider) => (
            <option key={rider.id} value={rider.id}>
              {rider.full_name} — {rider.phone}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={!riders.length || loading}
        className="rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? "Generating..." : "Generate invitation"}
      </button>

      {!riders.length && (
        <p className="text-sm text-gray-500">
          All your riders are already linked, or no riders have been added yet.
        </p>
      )}

      {error && <p className="text-sm text-red-700">{error}</p>}

      {token && (
        <div className="space-y-3 rounded-lg border border-green-200 bg-green-50 p-4">
          <p className="font-semibold text-green-900">Invitation created</p>
          <p className="break-all font-mono text-sm text-green-900">{token}</p>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(token)}
            className="rounded-lg border border-green-300 px-4 py-2 text-sm font-medium"
          >
            Copy invitation token
          </button>
          <p className="text-sm text-green-800">
            Send this token securely to the rider. They must sign in and open
            /rider-activation before it expires.
          </p>
        </div>
      )}
    </form>
  );
}