"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import PageHeading from "@/components/page-heading";
import {
  acceptBusinessOrder,
  declineBusinessOrder,
  assignBusinessOrderRider,
} from "@/lib/business/order-actions";

type OrderStatus =
  | "received"
  | "accepted"
  | "declined"
  | "rider_assigned"
  | "picked_up"
  | "on_the_way"
  | "arriving"
  | "delivered"
  | "cancellation_requested"
  | "cancelled";

type OrderItem = {
  id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type Order = {
  id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  delivery_instructions: string | null;
  status: OrderStatus;
  payment_method: "cash_on_delivery" | "mpesa_on_delivery";
  payment_status: "due" | "paid" | "failed" | "refunded";
  subtotal: number;
  total: number;
  created_at: string;
  order_items: OrderItem[];
};

type AvailableRider = {
  id: string;
  full_name: string;
  phone: string;
};

const filters = [
  { label: "All", value: "all" },
  { label: "New", value: "received" },
  { label: "Accepted", value: "accepted" },
  { label: "Declined", value: "declined" },
  { label: "Rider assigned", value: "rider_assigned" },
  { label: "Picked up", value: "picked_up" },
  { label: "On the way", value: "on_the_way" },
  { label: "Arriving", value: "arriving" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancellation requested", value: "cancellation_requested" },
  { label: "Cancelled", value: "cancelled" },
];

const statusLabels: Record<OrderStatus, string> = {
  received: "New",
  accepted: "Accepted",
  declined: "Declined",
  rider_assigned: "Rider assigned",
  picked_up: "Picked up",
  on_the_way: "On the way",
  arriving: "Arriving",
  delivered: "Delivered",
  cancellation_requested: "Cancellation requested",
  cancelled: "Cancelled",
};

const statusStyles: Record<OrderStatus, string> = {
  received: "bg-blue-50 text-blue-700",
  accepted: "bg-indigo-50 text-indigo-700",
  declined: "bg-red-50 text-red-700",
  rider_assigned: "bg-purple-50 text-purple-700",
  picked_up: "bg-cyan-50 text-cyan-700",
  on_the_way: "bg-amber-50 text-amber-700",
  arriving: "bg-orange-50 text-orange-700",
  delivered: "bg-green-50 text-green-700",
  cancellation_requested: "bg-rose-50 text-rose-700",
  cancelled: "bg-gray-100 text-gray-600",
};

function money(value: number) {
  return `KSh ${Number(value).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function paymentLabel(method: Order["payment_method"]) {
  return method === "cash_on_delivery"
    ? "Cash on delivery"
    : "M-Pesa on delivery";
}

function paymentStatusLabel(status: Order["payment_status"]) {
  const labels = {
    due: "Payment due",
    paid: "Paid",
    failed: "Payment failed",
    refunded: "Refunded",
  };

  return labels[status];
}

export default function OrdersManager({
  orders,
  availableRiders,
}: {
  orders: Order[];
  availableRiders: AvailableRider[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedRiderId, setSelectedRiderId] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesFilter = filter === "all" || order.status === filter;

      const matchesSearch =
        !term ||
        String(order.order_number).includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        order.customer_phone.includes(term) ||
        order.delivery_address.toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const newOrders = orders.filter((order) => order.status === "received").length;

  const activeOrders = orders.filter((order) =>
    ["accepted", "rider_assigned", "picked_up", "on_the_way", "arriving"]
      .includes(order.status)
  ).length;

  const deliveredOrders = orders.filter((order) => order.status === "delivered").length;

  function processOrder(orderId: string, decision: "accept" | "decline") {
    setMessage("");

    startTransition(async () => {
      const result = decision === "accept"
        ? await acceptBusinessOrder(orderId)
        : await declineBusinessOrder(orderId);

      setMessage(result.message);

      if (result.success) {
        setSelectedOrder(null);
        router.refresh();
      }
    });
  }

  function assignRider() {
    if (!selectedOrder || !selectedRiderId) {
      setMessage("Choose an available rider first.");
      return;
    }

    setMessage("");

    startTransition(async () => {
      const result = await assignBusinessOrderRider(
        selectedOrder.id,
        selectedRiderId
      );

      setMessage(result.message);

      if (result.success) {
        setSelectedOrder(null);
        setSelectedRiderId("");
        router.refresh();
      }
    });
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <PageHeading
          eyebrow="Business operations"
          title="Order management"
          description="Review incoming customer orders and manage fulfilment."
        />

        {message && (
          <div className="mt-5 rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700">
            {message}
          </div>
        )}

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "New orders", value: newOrders },
            { label: "Active deliveries", value: activeOrders },
            { label: "Delivered orders", value: deliveredOrders },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-gray-900">Customer orders</h2>
              <p className="mt-1 text-sm text-gray-500">
                {orders.length} orders in your business account.
              </p>
            </div>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order, customer, phone or address"
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-gray-900 sm:max-w-sm"
            />
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${
                  filter === item.value
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {filteredOrders.map((order) => (
              <div key={order.id} className="rounded-lg border border-gray-200 p-4">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-gray-900">
                        Order #{order.order_number}
                      </p>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[order.status]}`}>
                        {statusLabels[order.status]}
                      </span>
                    </div>

                    <p className="mt-2 text-sm font-medium text-gray-800">{order.customer_name}</p>
                    <p className="mt-1 text-sm text-gray-500">{order.customer_phone}</p>
                    <p className="mt-1 text-sm text-gray-500">{order.delivery_address}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      {new Date(order.created_at).toLocaleString("en-KE")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 lg:justify-end">
                    <div>
                      <p className="font-bold text-gray-900">{money(order.total)}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {paymentLabel(order.payment_method)}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedOrder(order);
                        setSelectedRiderId("");
                      }}
                      className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      View details
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filteredOrders.length === 0 && (
              <div className="rounded-lg bg-gray-50 p-10 text-center">
                <p className="font-semibold text-gray-900">No matching orders</p>
                <p className="mt-1 text-sm text-gray-500">
                  Orders will appear here when customers place them.
                </p>
              </div>
            )}
          </div>
        </section>

        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <section className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Order details
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-gray-900">
                    Order #{selectedOrder.order_number}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
                >
                  Close
                </button>
              </div>

              <div className="mt-6 space-y-4 text-sm">
                {[
                  ["Customer", selectedOrder.customer_name],
                  ["Phone", selectedOrder.customer_phone],
                  ["Delivery address", selectedOrder.delivery_address],
                  ["Instructions", selectedOrder.delivery_instructions || "None"],
                  ["Payment method", paymentLabel(selectedOrder.payment_method)],
                  ["Payment status", paymentStatusLabel(selectedOrder.payment_status)],
                  ["Subtotal", money(selectedOrder.subtotal)],
                  ["Total", money(selectedOrder.total)],
                  ["Status", statusLabels[selectedOrder.status]],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 border-b border-gray-100 pb-3">
                    <span className="text-gray-500">{label}</span>
                    <span className="text-right font-medium text-gray-900">{value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <h3 className="font-semibold text-gray-900">Order items</h3>
                <div className="mt-3 space-y-3">
                  {selectedOrder.order_items?.map((item) => (
                    <div key={item.id} className="flex justify-between gap-4 rounded-lg bg-gray-50 p-3 text-sm">
                      <div>
                        <p className="font-medium text-gray-900">{item.product_name}</p>
                        <p className="mt-1 text-gray-500">
                          Quantity: {item.quantity} × {money(item.unit_price)}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-900">{money(item.line_total)}</p>
                    </div>
                  ))}

                  {!selectedOrder.order_items?.length && (
                    <p className="text-sm text-gray-500">No item details are available.</p>
                  )}
                </div>
              </div>

              {selectedOrder.status === "received" && (
                <div className="mt-6 border-t border-gray-200 pt-5">
                  <p className="mb-3 text-sm font-semibold text-gray-900">Review this order</p>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      disabled={isPending}
                      onClick={() => processOrder(selectedOrder.id, "accept")}
                      className="flex-1 rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
                    >
                      {isPending ? "Processing..." : "Accept order"}
                    </button>
                    <button
                      disabled={isPending}
                      onClick={() => processOrder(selectedOrder.id, "decline")}
                      className="flex-1 rounded-lg border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      Decline order
                    </button>
                  </div>
                </div>
              )}

              {selectedOrder.status === "accepted" && (
                <div className="mt-6 border-t border-gray-200 pt-5">
                  <h3 className="font-semibold text-gray-900">Assign a rider</h3>
                  {availableRiders.length === 0 ? (
                    <p className="mt-2 text-sm text-gray-500">
                      No available riders. Register a rider or mark an existing rider as available.
                    </p>
                  ) : (
                    <>
                      <select
                        value={selectedRiderId}
                        onChange={(event) => setSelectedRiderId(event.target.value)}
                        className="mt-3 w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
                      >
                        <option value="">Choose an available rider</option>
                        {availableRiders.map((rider) => (
                          <option key={rider.id} value={rider.id}>
                            {rider.full_name} — {rider.phone}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={isPending || !selectedRiderId}
                        onClick={assignRider}
                        className="mt-3 w-full rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        {isPending ? "Assigning..." : "Assign rider"}
                      </button>
                    </>
                  )}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}