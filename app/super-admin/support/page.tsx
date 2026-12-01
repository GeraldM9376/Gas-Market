import DashboardShell from "@/components/dashboard-shell";
import { superAdminNavigation } from "@/components/dashboard-navigation";

const supportStatistics = [
  { label: "Total complaints", value: "0" },
  { label: "Open complaints", value: "0" },
  { label: "Under investigation", value: "0" },
  { label: "Resolved complaints", value: "0" },
];

const complaintCategories = [
  "Delivery problems",
  "Payment disputes",
  "Order cancellations",
  "Business complaints",
  "Rider complaints",
  "Account and access",
  "Product and pricing",
  "Other issues",
];

export default function SuperAdminSupportPage() {
  return (
    <DashboardShell
      portalName="Super Admin"
      portalDescription="Platform administration"
      title="Complaints and Support"
      description="Review customer complaints, business disputes and operational support requests."
      navigation={superAdminNavigation}
    >
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {supportStatistics.map((stat) => (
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
              Support operations
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              All support cases will be managed centrally, with clear
              ownership, investigation history and resolution records.
            </p>
          </div>

          <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
            Support system pending
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: "New complaints",
              description: "Cases awaiting initial review.",
            },
            {
              title: "Under investigation",
              description: "Cases assigned for further investigation.",
            },
            {
              title: "Awaiting response",
              description: "Cases requiring information from another party.",
            },
            {
              title: "Resolved",
              description: "Cases with documented resolutions.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-lg border border-slate-200 p-4"
            >
              <h3 className="text-sm font-semibold text-slate-800">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-500">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Support cases
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Complaints and support requests from across the platform.
          </p>
        </div>

        <div className="border-b border-slate-200 p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Complaint categories
          </p>

          <div className="flex flex-wrap gap-2">
            {complaintCategories.map((category) => (
              <span
                key={category}
                className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600"
              >
                {category}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Case reference</th>
                <th className="px-6 py-4 font-semibold">Submitted by</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Related business</th>
                <th className="px-6 py-4 font-semibold">Date submitted</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Priority</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan={7} className="px-6 py-14 text-center">
                  <p className="font-semibold text-slate-800">
                    No support cases available
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Submitted complaints will appear here after the support
                    system is connected.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-6 py-4">
          <p className="text-xs leading-5 text-slate-500">
            Each complaint will have a unique reference, assigned handler,
            status history and documented resolution.
          </p>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Complaint resolution process
          </h2>

          <ol className="mt-5 space-y-4">
            {[
              {
                title: "Receive complaint",
                description: "Record the issue and identify the affected order or account.",
              },
              {
                title: "Review and assign",
                description: "Assess the case and assign an authorized handler.",
              },
              {
                title: "Investigate",
                description: "Review relevant order, payment and delivery records.",
              },
              {
                title: "Resolve and close",
                description: "Document the decision and communicate the outcome.",
              },
            ].map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-5 text-slate-500">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Support safeguards
          </h2>

          <div className="mt-5 space-y-4">
            {[
              {
                title: "Documented decisions",
                description: "Important decisions and complaint outcomes must be recorded.",
              },
              {
                title: "Restricted access",
                description: "Only authorized personnel can access sensitive complaint information.",
              },
              {
                title: "Payment investigation",
                description: "Financial disputes must be checked against verified payment records.",
              },
              {
                title: "Customer privacy",
                description: "Personal information must only be visible to authorized handlers.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-lg bg-slate-50 p-4"
              >
                <h3 className="text-sm font-semibold text-slate-800">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-5 text-slate-500">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </DashboardShell>
  );
}