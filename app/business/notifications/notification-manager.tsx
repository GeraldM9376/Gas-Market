"use client";

import { useState, useTransition } from "react";
import { markBusinessNotificationRead } from "@/lib/business/notification-actions";

type Notification = {
  id: string;
  order_id: string | null;
  notification_type: string;
  title: string;
  message: string;
  read_at: string | null;
  created_at: string;
};

export default function NotificationManager({
  notifications,
}: {
  notifications: Notification[];
}) {
  const [items, setItems] = useState(notifications);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function markRead(id: string) {
    setPendingId(id);
    setMessage("");

    startTransition(async () => {
      const result = await markBusinessNotificationRead(id);
      setMessage(result.message);

      if (result.success) {
        setItems((current) =>
          current.map((item) =>
            item.id === id
              ? { ...item, read_at: new Date().toISOString() }
              : item
          )
        );
      }

      setPendingId(null);
    });
  }

  const unreadCount = items.filter((item) => !item.read_at).length;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
        </p>
        {message && (
          <p role="status" className="text-sm text-slate-600">{message}</p>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border bg-white p-8 text-center">
          <h2 className="font-semibold text-slate-900">No notifications yet</h2>
          <p className="mt-2 text-sm text-slate-500">
            New orders and order status updates will appear here.
          </p>
        </div>
      ) : (
        items.map((item) => (
          <article
            key={item.id}
            className={`rounded-xl border p-4 ${
              item.read_at ? "bg-white" : "border-blue-200 bg-blue-50/50"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-slate-900">{item.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                <p className="mt-2 text-xs text-slate-400">
                  {new Date(item.created_at).toLocaleString("en-KE")}
                </p>
              </div>

              {!item.read_at && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => markRead(item.id)}
                  className="rounded-lg border bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
                >
                  {pendingId === item.id ? "Saving..." : "Mark as read"}
                </button>
              )}
            </div>
          </article>
        ))
      )}
    </section>
  );
}