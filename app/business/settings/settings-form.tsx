"use client";

import { useActionState } from "react";
import { updateBusinessSettings } from "@/lib/business/settings-actions";

const initialState = {
  success: false,
  message: "",
};

export default function SettingsForm({
  business,
}: {
  business: {
    name: string;
    description: string | null;
    phone: string;
    whatsapp: string | null;
    email: string | null;
    address: string;
  };
}) {
  const [state, action, pending] = useActionState(
    updateBusinessSettings,
    initialState
  );

  return (
    <form action={action} className="max-w-3xl space-y-5 rounded-xl border bg-white p-5">
      <div>
        <label className="mb-1 block text-sm font-medium">Business name</label>
        <input
          name="name"
          required
          minLength={2}
          maxLength={100}
          defaultValue={business.name}
          className="w-full rounded-lg border px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Business description</label>
        <textarea
          name="description"
          rows={4}
          maxLength={2000}
          defaultValue={business.description ?? ""}
          className="w-full rounded-lg border px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Phone number</label>
        <input
          name="phone"
          required
          type="tel"
          maxLength={30}
          defaultValue={business.phone}
          className="w-full rounded-lg border px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">WhatsApp number</label>
        <input
          name="whatsapp"
          type="tel"
          maxLength={30}
          defaultValue={business.whatsapp ?? ""}
          className="w-full rounded-lg border px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Email address</label>
        <input
          name="email"
          type="email"
          maxLength={255}
          defaultValue={business.email ?? ""}
          className="w-full rounded-lg border px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Business address</label>
        <textarea
          name="address"
          required
          minLength={3}
          maxLength={300}
          rows={3}
          defaultValue={business.address}
          className="w-full rounded-lg border px-3 py-2"
        />
      </div>

      {state.message && (
        <p
          role={state.success ? "status" : "alert"}
          className={`rounded-lg p-3 text-sm ${
            state.success ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Saving..." : "Save business settings"}
      </button>
    </form>
  );
}