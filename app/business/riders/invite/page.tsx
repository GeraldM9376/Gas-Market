export const instant = false;

import Link from "next/link";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";
import RiderInvitationForm from "./rider-invitation-form";

export default async function RiderInvitationPage() {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: riders, error } = await supabase
    .from("riders")
    .select("id, full_name, phone")
    .eq("business_id", context.businessId)
    .is("user_id", null)
    .order("full_name");

  if (error) throw new Error(error.message);

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <Link href="/business/riders" className="text-sm text-gray-600">
        Back to riders
      </Link>
      <div>
        <h1 className="text-2xl font-bold">Invite a rider to activate their account</h1>
        <p className="mt-2 text-sm text-gray-600">
          Generate a one-time invitation for a rider who already has a login account.
          The invitation expires after 48 hours.
        </p>
      </div>
      <RiderInvitationForm riders={riders || []} />
    </main>
  );
}