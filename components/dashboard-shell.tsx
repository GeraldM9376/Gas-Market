"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { riderNavigation } from "@/components/dashboard-navigation";

export type DashboardNavItem = {
  label: string;
  href: string;
};

type DashboardShellProps = {
  portalName?: string;
  portalDescription?: string;
  title: string;
  description: string;
  navigation?: DashboardNavItem[];
  children: React.ReactNode;
  role?: string;
};

export default function DashboardShell({
  portalName,
  portalDescription,
  title,
  description,
  navigation,
  children,
  role,
}: DashboardShellProps) {
  const pathname = usePathname();

  const resolvedPortalName =
    portalName ?? (role === "rider" ? "Rider Portal" : "Management Portal");

  const resolvedPortalDescription =
    portalDescription ??
    (role === "rider"
      ? "Delivery and rider management"
      : "Gas Market Management");

  const resolvedNavigation =
    navigation ?? (role === "rider" ? riderNavigation : []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <aside className="w-full border-b border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="border-b border-slate-200 px-6 py-6">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-green-800"
          >
            GAS MARKET
          </Link>
          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">
            Management Platform
          </p>
        </div>

        <div className="border-b border-slate-200 px-6 py-5">
          <p className="text-sm font-semibold text-slate-900">
            {resolvedPortalName}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {resolvedPortalDescription}
          </p>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto">
          {resolvedNavigation.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href + "/"));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-lg px-4 py-3 text-sm font-medium transition lg:w-full ${
                  active
                    ? "bg-green-50 text-green-800"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-slate-200 p-5 lg:block">
          <p className="text-xs text-slate-400">GAS MARKET</p>
          <p className="mt-1 text-xs text-slate-500">
            Business management system
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1 lg:ml-64">
        <header className="flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {resolvedPortalName}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              Gas Market Management
            </p>
          </div>

          <Link
            href="/"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Public website
          </Link>
        </header>

        <main className="mx-auto max-w-7xl p-5 sm:p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {description}
            </p>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}