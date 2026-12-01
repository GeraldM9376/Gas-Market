import DashboardShell from "@/components/dashboard-shell";
import { superAdminNavigation } from "@/components/dashboard-navigation";

const settingGroups = [
  {
    title: "Platform identity",
    description: "Manage the public identity and contact information of Gas Market.",
    settings: [
      {
        name: "Platform name",
        value: "Gas Market",
        detail: "The name displayed across the platform.",
      },
      {
        name: "Platform website",
        value: "Not configured",
        detail: "The main public website address.",
      },
      {
        name: "Support email",
        value: "Not configured",
        detail: "The official customer support email.",
      },
      {
        name: "Support phone",
        value: "Not configured",
        detail: "The official platform support number.",
      },
    ],
  },
  {
    title: "Operational settings",
    description: "Define general rules that apply across registered businesses.",
    settings: [
      {
        name: "Default currency",
        value: "KES - Kenyan Shilling",
        detail: "Currency used for platform transactions.",
      },
      {
        name: "Default country",
        value: "Kenya",
        detail: "Primary country of platform operation.",
      },
      {
        name: "Delivery pricing",
        value: "Free delivery",
        detail: "Customers are not charged a delivery fee at checkout.",
      },
      {
        name: "Business approval",
        value: "Administrator approval required",
        detail: "New businesses must be reviewed before activation.",
      },
    ],
  },
  {
    title: "Security and access",
    description: "Platform security policies and administrator access controls.",
    settings: [
      {
        name: "Business data isolation",
        value: "Required",
        detail: "Businesses must only access their own records.",
      },
      {
        name: "Administrator authentication",
        value: "Secure authentication required",
        detail: "Administrative pages must never be accessible without authorization.",
      },
      {
        name: "Audit logging",
        value: "Required",
        detail: "Important administrative and financial actions must be recorded.",
      },
      {
        name: "Payment verification",
        value: "Provider callback required",
        detail: "Payments must be verified by the payment provider before confirmation.",
      },
    ],
  },
  {
    title: "Platform integrations",
    description: "External services that will power platform functionality.",
    settings: [
      {
        name: "Database",
        value: "Supabase - Pending setup",
        detail: "Business records, orders, users and platform data.",
      },
      {
        name: "Payment provider",
        value: "M-Pesa Daraja - Pending setup",
        detail: "Payment initiation and verified payment callbacks.",
      },
      {
        name: "Maps and location",
        value: "Pending setup",
        detail: "Customer locations, delivery zones and rider navigation.",
      },
      {
        name: "Notifications",
        value: "Pending setup",
        detail: "Order updates and business notifications.",
      },
    ],
  },
];

export default function SuperAdminSettingsPage() {
  return (
    <DashboardShell
      portalName="Super Admin"
      portalDescription="Platform administration"
      title="Platform Settings"
      description="Review the global configuration, security policies and service integrations for Gas Market."
      navigation={superAdminNavigation}
    >
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Platform configuration
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              These settings define how the central Gas Market platform
              operates. They are reference values until configuration
              management is connected to the database.
            </p>
          </div>

          <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
            Configuration pending
          </span>
        </div>
      </section>

      <div className="mt-8 space-y-6">
        {settingGroups.map((group) => (
          <section
            key={group.title}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-200 px-6 py-5">
              <h2 className="text-lg font-bold text-slate-900">
                {group.title}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {group.description}
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {group.settings.map((setting) => (
                <div
                  key={setting.name}
                  className="flex flex-col justify-between gap-3 px-6 py-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      {setting.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {setting.detail}
                    </p>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <span className="inline-flex rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
                      {setting.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Configuration management
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
          Editable settings, administrator permissions, change history and
          configuration validation will be implemented after the platform
          database and authentication system are established.
        </p>

        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-800">
            No configuration changes are currently being applied.
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Financial, security and operational changes will require
            authorization and an audit record.
          </p>
        </div>
      </section>
    </DashboardShell>
  );
}