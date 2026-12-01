export const instant = false;

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import NotificationManager from "./notification-manager";

export default async function BusinessNotificationsPage() {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: notifications, error } = await supabase
    .from("business_notifications")
    .select("id, order_id, notification_type, title, message, read_at, created_at")
    .eq("business_id", context.businessId)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return (
      <main className="mx-auto max-w-4xl p-6">
        <p className="text-red-700">
          Could not load notifications: {error.message}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-6">
      <header>
        <Link href="/business/dashboard" className="text-sm text-blue-700 underline">
          Back to dashboard
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">Notifications</h1>
        <p className="mt-1 text-sm text-slate-500">
          New customer orders and order status updates.
        </p>
      </header>

      <NotificationManager notifications={notifications ?? []} />
    </main>
  );
}