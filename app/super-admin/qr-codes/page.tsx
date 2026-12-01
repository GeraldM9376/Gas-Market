import DashboardShell from "@/components/dashboard-shell";
import { superAdminNavigation } from "@/components/dashboard-navigation";

const statistics = [
  { label: "Total QR codes", value: "0" },
  { label: "Active QR codes", value: "0" },
  { label: "Inactive QR codes", value: "0" },
  { label: "Storefront visits", value: "0" },
];

const qrFeatures = [
  {
    title: "Unique business QR codes",
    description: "Each business receives a unique code linked to its own public storefront.",
  },
  {
    title: "Storefront verification",
    description: "Confirm that each code opens the correct business storefront.",
  },
  {
    title: "QR code downloads",
    description: "Provide downloadable QR files for posters, stickers and business counters.",
  },
  {
    title: "Code status management",
    description: "Monitor active codes and deactivate codes belonging to suspended or removed businesses.",
  },
];

export default function SuperAdminQrCodesPage() {
  return (
    <DashboardShell
      portalName="Super Admin"
      portalDescription="Platform administration"
      title="QR Code Management"
      description="Manage unique storefront QR codes for businesses registered on Gas Market."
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
              Business storefront QR codes
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              Each approved business will have a permanent storefront
              address and a QR code that directs customers to that address.
            </p>
          </div>

          <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
            QR integration pending
          </span>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4 font-semibold">Business</th>
                <th className="px-6 py-4 font-semibold">Storefront URL</th>
                <th className="px-6 py-4 font-semibold">QR reference</th>
                <th className="px-6 py-4 font-semibold">Created date</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan={6} className="px-6 py-14 text-center">
                  <p className="font-semibold text-slate-800">
                    No business QR codes available
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    QR records will appear here after business registration
                    and QR generation are connected.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 border-t border-slate-200 pt-4">
          <p className="text-xs leading-5 text-slate-500">
            QR codes will be associated with business records rather than
            individual user accounts. Suspending a business must not allow
            its QR code to redirect customers to another business.
          </p>
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            QR code lifecycle
          </h2>

          <ol className="mt-5 space-y-4">
            {[
              {
                title: "Business approved",
                description: "The business receives an approved platform status.",
              },
              {
                title: "Storefront created",
                description: "A unique public storefront address is assigned.",
              },
              {
                title: "QR code generated",
                description: "The QR code is linked to the business storefront.",
              },
              {
                title: "Code distributed",
                description: "The business downloads and displays its QR code.",
              },
              {
                title: "Status monitored",
                description: "The platform monitors business and storefront availability.",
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
            QR code capabilities
          </h2>

          <div className="mt-5 space-y-4">
            {qrFeatures.map((feature) => (
              <div
                key={feature.title}
                className="rounded-lg bg-slate-50 p-4"
              >
                <h3 className="text-sm font-semibold text-slate-800">
                  {feature.title}
                </h3>
                <p className="mt-1 text-sm leading-5 text-slate-500">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          QR code security
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          QR codes will contain storefront links, not private business
          credentials or sensitive customer information. Business identity
          and storefront availability will be validated by the platform
          when a customer opens a QR link.
        </p>

        <div className="mt-5 rounded-lg bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">
            Unique storefront ownership
          </p>
          <p className="mt-1 text-sm leading-5 text-slate-500">
            Every QR code must resolve to exactly one business. Business
            owners must not be able to change another business's storefront
            destination.
          </p>
        </div>
      </section>
    </DashboardShell>
  );
}