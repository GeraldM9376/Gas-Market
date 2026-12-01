export const instant = false;


import Link from "next/link";
import DashboardShell from "@/components/dashboard-shell";
import { superAdminNavigation } from "@/components/dashboard-navigation";
import BusinessReviewActions from "./business-review-actions";
import { requireSuperAdmin } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

type BusinessRecord = {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  status: "pending" | "active" | "suspended" | "rejected";
  created_at: string;
  business_members: {
    role: string;
    profiles: {
      full_name: string | null;
      phone: string | null;
    } | null;
  }[];
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function statusStyle(status: string) {
  switch (status) {
    case "active":
      return "bg-green-50 text-green-700";
    case "pending":
      return "bg-amber-50 text-amber-700";
    case "suspended":
      return "bg-red-50 text-red-700";
    case "rejected":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

export default async function BusinessesPage() {
  await requireSuperAdmin();

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("businesses")
    .select(`
      id,
      name,
      phone,
      address,
      status,
      created_at,
      business_members (
        role,
        profiles (
          full_name,
          phone
        )
      )
    `)
    .order("created_at", { ascending: false });

  const businesses = (data ?? []) as unknown as BusinessRecord[];

  const totalBusinesses = businesses.length;
  const pendingCount = businesses.filter(
    (business) => business.status === "pending"
  ).length;
  const suspendedCount = businesses.filter(
    (business) => business.status === "suspended"
  ).length;
  const activeCount = businesses.filter(
    (business) => business.status === "active"
  ).length;

  return (
    <DashboardShell
      portalName="Super Admin"
      portalDescription="Platform administration"
      title="Business Management"
      description="Review registration applications and manage businesses operating on Gas Market."
      navigation={superAdminNavigation}
    >
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          Could not load business records: {error.message}
        </div>
      )}

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total businesses", value: totalBusinesses },
          { label: "Pending applications", value: pendingCount },
          { label: "Active businesses", value: activeCount },
          { label: "Suspended businesses", value: suspendedCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-3 text-3xl font-bold text-slate-950">
              {item.value}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-950">
              Registered businesses
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Live business applications and registered businesses.
            </p>
          </div>

          <span className="rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
            Supabase connected
          </span>
        </div>

        {businesses.length === 0 && !error ? (
          <div className="p-10 text-center">
            <h3 className="font-semibold text-slate-800">
              No businesses registered yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              New business applications will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Business</th>
                  <th className="px-6 py-4 font-semibold">Owner</th>
                  <th className="px-6 py-4 font-semibold">Location</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Registered</th>
                  <th className="px-6 py-4 font-semibold">Review</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {businesses.map((business) => {
                  const owner = business.business_members?.find(
                    (member) => member.role === "owner"
                  );

                  const ownerName =
                    owner?.profiles?.full_name || "Owner information unavailable";

                  const ownerPhone =
                    owner?.profiles?.phone || business.phone || "Not provided";

                  return (
                    <tr key={business.id}>
                      <td className="px-6 py-5">
                        <p className="font-semibold text-slate-900">
                          {business.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {business.id.slice(0, 8)}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="font-medium text-slate-800">
                          {ownerName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {ownerPhone}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-slate-500">
                        {business.address || "Not provided"}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize ${statusStyle(
                            business.status
                          )}`}
                        >
                          {business.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-slate-500">
                        {formatDate(business.created_at)}
                      </td>

                      <td className="px-6 py-5">
                        {business.status === "pending" ? (
                          <BusinessReviewActions businessId={business.id} />
                        ) : (
                          <span className="text-xs text-slate-400">
                            No action required
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-200 p-6 text-sm text-slate-500">
          Showing {businesses.length} business records.
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-950">
          Business administration
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Pending applications can be approved or rejected using secure
          database functions. Only authenticated Super Admins can perform
          these actions.
        </p>

        <div className="mt-5">
          <Link
            href="/super-admin/dashboard"
            className="inline-flex rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Return to overview
          </Link>
        </div>
      </section>
    </DashboardShell>
  );
}
