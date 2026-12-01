import DashboardShell from "@/components/dashboard-shell";
import { superAdminNavigation } from "@/components/dashboard-navigation";

const statistics = [
  { label: "Total businesses", value: "0", detail: "All registered businesses" },
  { label: "Total orders", value: "0", detail: "Orders across the platform" },
  { label: "Gross order value", value: "KSh 0", detail: "Before refunds and adjustments" },
  { label: "Completed deliveries", value: "0", detail: "Successfully delivered orders" },
];

const performanceAreas = [
  {
    title: "Business growth",
    description: "Monitor new registrations, approved businesses, active businesses and suspended accounts.",
  },
  {
    title: "Order performance",
    description: "Track received, accepted, cancelled, completed and outstanding orders.",
  },
  {
    title: "Financial performance",
    description: "Review verified payments, refunds, outstanding payments and gross order value.",
  },
  {
    title: "Delivery performance",
    description: "Measure completed deliveries, average delivery time and delivery exceptions.",
  },
  {
    title: "Customer activity",
    description: "Monitor new customers, repeat orders and customer retention.",
  },
  {
    title: "Business performance",
    description: "Compare business activity, order volumes and sales across registered businesses.",
  },
];

const reportRows = [
  { metric: "New business registrations", value: "0" },
  { metric: "Approved businesses", value: "0" },
  { metric: "Orders received", value: "0" },
  { metric: "Orders completed", value: "0" },
  { metric: "Orders cancelled", value: "0" },
  { metric: "Verified payment value", value: "KSh 0" },
];

export default function SuperAdminAnalyticsPage() {
  return (
    <DashboardShell
      portalName="Super Admin"
      portalDescription="Platform administration"
      title="Platform Analytics"
      description="Monitor business growth, marketplace activity, financial performance and delivery operations."
      navigation={superAdminNavigation}
    >
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Platform performance overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Consolidated performance across all registered businesses.
          </p>
        </div>

        <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
          Awaiting live data
        </span>
      </section>

      <section className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => (
          <article
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {stat.value}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              {stat.detail}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Order activity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Platform-wide order volume and completion performance.
            </p>
          </div>

          <div className="mt-8 flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50">
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-700">
                Order analytics unavailable
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Charts will appear when order records are connected.
              </p>
            </div>
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Financial performance
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Verified payment activity and marketplace transaction value.
            </p>
          </div>

          <div className="mt-8 flex h-52 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50">
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-700">
                Financial analytics unavailable
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Financial charts will use verified transaction records.
              </p>
            </div>
          </div>
        </article>
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Operational report summary
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Key measurements used to evaluate platform operations.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {reportRows.map((row) => (
            <div
              key={row.metric}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <p className="text-sm text-slate-600">{row.metric}</p>
              <p className="text-sm font-semibold text-slate-900">
                {row.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">
            Analytics categories
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Reports that will be available to platform administrators.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {performanceAreas.map((area) => (
            <article
              key={area.title}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <h3 className="font-semibold text-slate-900">
                {area.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {area.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Reporting and data accuracy
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Reports will distinguish gross order value from verified payments,
          refunds and actual platform income. Business sales will not be
          presented as Gas Market revenue unless a separate platform
          commission or subscription arrangement is approved.
        </p>
        <div className="mt-5 rounded-lg bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">
            Reporting integration pending
          </p>
          <p className="mt-1 text-sm leading-5 text-slate-500">
            Date filters, business comparisons, downloadable reports and
            live charts will be implemented after database integration.
          </p>
        </div>
      </section>
    </DashboardShell>
  );
}