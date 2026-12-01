export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { requireSuperAdmin } from "@/lib/auth/roles";
import { UserRoleControl } from "../admin-management-controls";
export default async function SuperAdminUsersPage() {
  await requireSuperAdmin();
  const supabase = await createClient();

  const { data: users, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Platform users</h1>
        <p className="mt-2 text-sm text-slate-600">
          Review registered accounts and manage permitted user roles.
        </p>
      </header>

      {error ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Could not load users: {error.message}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Current role</th>
                <th className="p-3">Registered</th>
                <th className="p-3">Manage role</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((user) => (
                <tr key={user.id} className="border-t align-top">
                  <td className="p-3">
                    <p className="font-semibold text-slate-900">
                      {user.full_name || "Unnamed user"}
                    </p>
                    <p className="mt-1 max-w-56 truncate text-xs text-slate-400">
                      {user.id}
                    </p>
                  </td>
                  <td className="p-3">{user.phone || "Not provided"}</td>
                  <td className="p-3 capitalize">
                    {String(user.role).replaceAll("_", " ")}
                  </td>
                  <td className="p-3">
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString("en-KE")
                      : "Unknown"}
                  </td>
                  <td className="p-3">
                    <UserRoleControl
                      userId={user.id}
                      currentRole={user.role}
                    />
                  </td>
                </tr>
              ))}
              {!users?.length && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-500">
                    No user profiles found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}