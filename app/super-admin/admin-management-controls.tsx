"use client";

import { useState, useTransition } from "react";
import {
  setBusinessStatus,
  updatePlatformUserRole,
} from "@/lib/admin/management-actions";

export function BusinessStatusControl({
  businessId,
  currentStatus,
}: {
  businessId: string;
  currentStatus: string;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const nextStatus =
    currentStatus === "active" ? "suspended" : "active";

  function changeStatus() {
    const confirmed = window.confirm(
      `Are you sure you want to ${nextStatus} this business?`
    );

    if (!confirmed) return;

    startTransition(async () => {
      const result = await setBusinessStatus(
        businessId,
        nextStatus as "active" | "suspended"
      );
      setMessage(result.message);
    });
  }

  return (
    <div className="space-y-1">
      <button
        type="button"
        disabled={pending}
        onClick={changeStatus}
        className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50"
      >
        {pending
          ? "Updating..."
          : currentStatus === "active"
            ? "Suspend business"
            : "Activate business"}
      </button>
      {message && <p role="status" className="text-xs text-slate-500">{message}</p>}
    </div>
  );
}

export function UserRoleControl({
  userId,
  currentRole,
}: {
  userId: string;
  currentRole: string;
}) {
  const [role, setRole] = useState(currentRole);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function save() {
    if (!["customer", "business_owner", "rider"].includes(role)) return;

    startTransition(async () => {
      const result = await updatePlatformUserRole(
        userId,
        role as "customer" | "business_owner" | "rider"
      );
      setMessage(result.message);
    });
  }

  if (currentRole === "super_admin") {
    return <span className="text-sm font-semibold text-slate-700">Protected Super Admin</span>;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={role}
        onChange={(event) => setRole(event.target.value)}
        className="rounded-lg border px-3 py-2 text-sm"
      >
        <option value="customer">Customer</option>
        <option value="business_owner">Business owner</option>
        <option value="rider">Rider</option>
      </select>
      <button
        type="button"
        onClick={save}
        disabled={pending || role === currentRole}
        className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
      >
        {pending ? "Saving..." : "Save role"}
      </button>
      {message && <span role="status" className="w-full text-xs text-slate-500">{message}</span>}
    </div>
  );
}