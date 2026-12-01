export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { activateRiderAccount } from "./actions";

export default async function RiderActivationPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) redirect("/login");

  const params = await searchParams;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .maybeSingle();

  if (profile?.role === "rider") redirect("/rider/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-5">
      <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
        <Link href="/" className="text-sm text-gray-500 hover:text-gray-900">
          Back to home
        </Link>
        <h1 className="mt-5 text-2xl font-bold text-gray-900">
          Activate rider account
        </h1>
        <p className="mt-2 text-sm leading-6 text-gray-600">
          Enter the one-time invitation token provided by your gas business.
          You must be signed in to the account you want to use as a rider.
        </p>

        {params.error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {params.error}
          </p>
        )}

        <form action={activateRiderAccount} className="mt-6 space-y-4">
          <div>
            <label htmlFor="invitation_token" className="mb-2 block text-sm font-medium text-gray-700">
              Invitation token
            </label>
            <input
              id="invitation_token"
              name="invitation_token"
              required
              autoComplete="off"
              className="w-full rounded-lg border border-gray-300 px-3 py-3 font-mono text-sm"
              placeholder="Paste your invitation token"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Activate rider account
          </button>
        </form>
      </section>
    </main>
  );
}