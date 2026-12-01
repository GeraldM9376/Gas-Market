import DashboardShell from "@/components/dashboard-shell";
import { superAdminNavigation } from "@/components/dashboard-navigation";

const statistics = [
  { label: "Total notifications", value: "0" },
  { label: "Unread notifications", value: "0" },
  { label: "Critical alerts", value: "0" },
  { label: "Resolved alerts", value: "0" },
];

const notificationCategories = [
  {
    title: "Business registrations",
    description: "Alerts when a new gas business submits an application or requires approval.",
  },
  {
    title: "Order activity",
    description: "Notifications about unusual order activity, cancellations and unresolved orders.",
  },
  {
    title: "Payment activity",
    description: "Alerts for verified payments, failed transactions and payment discrepancies.",
  },
  {
    title: "Delivery operations",
    description: "Notifications about delayed deliveries, failed assignments and delivery exceptions.",
  },
  {
    title: "Customer support",
    description: "Alerts about new complaints, escalations and unresolved support cases.",
  },
  {
    title: "Security and administration",
    description: "Warnings about suspicious access and sensitive administrative activities.",
  },
];

export default function SuperAdminNotificationsPage() {
  return (
    <DashboardShell
      portalName="Super Admin"
      portalDescription="Platform administration"
      title="Notifications Centre"
      description="Monitor platform alerts and important operational events from one central location."
      navigation={superAdminNavigation}
    >
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => (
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
              Notification monitoring
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              Important platform events will be delivered to authorized
              administrators according to their notification permissions.
            </p>
          </div>

          <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
            Notifications pending
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notificationCategories.map((category) => (
            <article
              key={category.title}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h3 className="text-sm font-semibold text-slate-800">
                {category.title}
              </h3>
              <p className="mt-2 text-sm leading-5 text-slate-500">
                {category.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Recent notifications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            A chronological record of alerts requiring administrator attention.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Notification</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Priority</th>
                <th className="px-6 py-4 font-semibold">Date received</th>
                <th className="px-6 py-4 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan={5} className="px-6 py-14 text-center">
                  <p className="font-semibold text-slate-800">
                    No notifications available
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Platform alerts will appear here after the notification
                    service is connected.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-6 py-4">
          <p className="text-xs leading-5 text-slate-500">
            Notifications will include their source, timestamp, priority,
            related record and handling status.
          </p>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Notification delivery channels
          </h2>

          <div className="mt-5 space-y-4">
            {[
              {
                title: "Admin dashboard",
                description: "Display important alerts inside the Super Admin portal.",
                status: "Planned",
              },
              {
                title: "Email notifications",
                description: "Send important alerts to authorized administrator email addresses.",
                status: "Pending integration",
              },
              {
                title: "SMS notifications",
                description: "Send urgent operational and security alerts where required.",
                status: "Pending integration",
              },
              {
                title: "Real-time updates",
                description: "Deliver new alerts without requiring a page refresh.",
                status: "Pending integration",
              },
            ].map((channel) => (
              <div
                key={channel.title}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-4"
              >
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    {channel.title}
                  </h3>
                  <p className="mt-1 text-sm leading-5 text-slate-500">
                    {channel.description}
                  </p>
                </div>

                <span className="rounded-md bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600">
                  {channel.status}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Alert handling policy
          </h2>

          <div className="mt-5 space-y-4">
            {[
              {
                title: "Critical alerts",
                description: "Security incidents and serious payment discrepancies require prompt review.",
              },
              {
                title: "Operational alerts",
                description: "Order and delivery exceptions should be assigned to the responsible team.",
              },
              {
                title: "Acknowledgement",
                description: "Important alerts should record who reviewed and acknowledged them.",
              },
              {
                title: "Resolution history",
                description: "Resolved alerts should retain their handling and resolution history.",
              },
            ].map((policy) => (
              <div key={policy.title} className="border-b border-slate-100 pb-4 last:border-0">
                <h3 className="text-sm font-semibold text-slate-800">
                  {policy.title}
                </h3>
                <p className="mt-1 text-sm leading-5 text-slate-500">
                  {policy.description}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </DashboardShell>
  );
}