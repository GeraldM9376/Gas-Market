import DashboardShell from "@/components/dashboard-shell";
import { superAdminNavigation } from "@/components/dashboard-navigation";

const subscriptionStatistics = [
  { label: "Subscribed businesses", value: "0" },
  { label: "Active subscriptions", value: "0" },
  { label: "Expiring subscriptions", value: "0" },
  { label: "Subscription revenue", value: "KSh 0" },
];

const subscriptions = [
  {
    business: "No subscription records",
    plan: "Not assigned",
    startDate: "—",
    expiryDate: "—",
    amount: "—",
    status: "Awaiting data",
  },
];

export default function SuperAdminSubscriptionsPage() {
  return (
    <DashboardShell
      portalName="Super Admin"
      portalDescription="Platform administration"
      title="Subscription Management"
      description="Manage business subscriptions, billing arrangements and access to Gas Market services."
      navigation={superAdminNavigation}
    >
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {subscriptionStatistics.map((stat) => (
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

      <section className="mt-8 rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-6">
          <div>
            <h2 className="text-lg font-bold">Business subscriptions</h2>
            <p className="mt-1 text-sm text-slate-500">
              Review the subscription status of registered businesses.
            </p>
          </div>

          <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
            Billing model not finalized
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Business</th>
                <th className="px-6 py-4 font-semibold">Plan</th>
                <th className="px-6 py-4 font-semibold">Start date</th>
                <th className="px-6 py-4 font-semibold">Expiry date</th>
                <th className="px-6 py-4 font-semibold">Amount</th>
                <th className="px-6 py-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subscriptions.map((subscription) => (
                <tr key={subscription.business}>
                  <td className="px-6 py-5 font-semibold text-slate-800">
                    {subscription.business}
                  </td>
                  <td className="px-6 py-5 text-slate-500">
                    {subscription.plan}
                  </td>
                  <td className="px-6 py-5 text-slate-500">
                    {subscription.startDate}
                  </td>
                  <td className="px-6 py-5 text-slate-500">
                    {subscription.expiryDate}
                  </td>
                  <td className="px-6 py-5 text-slate-500">
                    {subscription.amount}
                  </td>
                  <td className="px-6 py-5">
                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                      {subscription.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 p-6">
          <p className="text-sm text-slate-500">
            Subscription records will appear here after the billing
            database and business subscription relationships are
            implemented.
          </p>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Subscription plans</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Create and manage subscription tiers after the platform's
            pricing and commercial model have been approved.
          </p>
          <div className="mt-5 rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-700">
              Plan configuration pending
            </p>
            <p className="mt-1 text-xs text-slate-500">
              No subscription prices or limits have been assumed.
            </p>
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold">Billing controls</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            The administration system will support renewals, payment
            verification, expiry notifications and subscription access
            controls.
          </p>
          <div className="mt-5 rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-700">
              Billing integration pending
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Financial changes will require authorized administrator
              actions and an audit trail.
            </p>
          </div>
        </article>
      </section>
    </DashboardShell>
  );
}