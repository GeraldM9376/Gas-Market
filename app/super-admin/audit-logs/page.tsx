import DashboardShell from "@/components/dashboard-shell";
import { superAdminNavigation } from "@/components/dashboard-navigation";

const auditStatistics = [
  { label: "Total recorded events", value: "0" },
  { label: "Administrator actions", value: "0" },
  { label: "Security events", value: "0" },
  { label: "Financial events", value: "0" },
];

const eventCategories = [
  "All events",
  "Authentication",
  "Business management",
  "Financial activity",
  "User management",
  "Security",
  "System configuration",
];

export default function SuperAdminAuditLogsPage() {
  return (
    <DashboardShell
      portalName="Super Admin"
      portalDescription="Platform administration"
      title="Audit Logs"
      description="Monitor important platform activities and maintain an accountable administrative history."
      navigation={superAdminNavigation}
    >
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {auditStatistics.map((stat) => (
          <article
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {stat.value}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Activity monitoring
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review actions performed by administrators, business owners,
              riders and platform services.
            </p>
          </div>

          <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
            Awaiting database integration
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-800">
              Authentication
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Login attempts, logout events and account access.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-800">
              Business management
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Approvals, suspensions and business configuration changes.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-800">
              Financial activity
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Payment verification, refunds and billing changes.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-800">
              User management
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Role changes, account suspensions and permission updates.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-800">
              Security events
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Access violations and sensitive administrative operations.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-800">
              System configuration
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Changes to global settings and platform integrations.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Recorded platform events
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Searchable activity history will be displayed in this table.
          </p>
        </div>

        <div className="border-b border-slate-200 p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Event category
          </p>

          <div className="flex flex-wrap gap-2">
            {eventCategories.map((category) => (
              <span
                key={category}
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  category === "All events"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {category}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Date and time</th>
                <th className="px-6 py-4 font-semibold">Actor</th>
                <th className="px-6 py-4 font-semibold">Event</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Target</th>
                <th className="px-6 py-4 font-semibold">Result</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan={6} className="px-6 py-14 text-center">
                  <p className="font-semibold text-slate-800">
                    No audit events available
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Activity records will appear after the audit logging
                    service is implemented.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-6 py-4">
          <p className="text-xs leading-5 text-slate-500">
            Audit records should include the acting user, action, affected
            record, timestamp and outcome. Sensitive credentials and payment
            secrets must never be stored in audit logs.
          </p>
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Audit record protection
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Audit history will be protected against unauthorized modification.
          Access to view, export or manage audit records will be restricted
          to authorized administrators.
        </p>

        <div className="mt-5 rounded-lg bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">
            Audit retention policy
          </p>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            Retention periods, export permissions and archival procedures
            will be defined before the production audit service is activated.
          </p>
        </div>
      </section>
    </DashboardShell>
  );
}