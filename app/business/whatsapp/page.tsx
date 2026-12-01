export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import WhatsAppMessage from "./whatsapp-message";
const messages = {
  order_received: (name: string, number: number) =>
    `Hello ${name}, we have received your gas order #${number}. We will update you when it is confirmed.`,
  order_accepted: (name: string, number: number) =>
    `Hello ${name}, your gas order #${number} has been accepted. We are preparing your delivery.`,
  rider_assigned: (name: string, number: number, rider: string) =>
    `Hello ${name}, rider ${rider} has been assigned to deliver your gas order #${number}.`,
  on_the_way: (name: string, number: number) =>
    `Hello ${name}, your gas order #${number} is on the way. Please be available at the delivery location.`,
  arriving: (name: string, number: number) =>
    `Hello ${name}, your rider is arriving with gas order #${number}. Please prepare to receive your order.`,
  delivered: (name: string, number: number) =>
    `Hello ${name}, your gas order #${number} has been marked as delivered. Thank you for choosing us.`,
  payment_received: (name: string, number: number, amount: number) =>
    `Hello ${name}, we confirm receipt of KSh ${amount.toLocaleString("en-KE")} for order #${number}. Thank you.`,
};

export default async function BusinessWhatsAppPage() {
  const context = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      customer_name,
      customer_phone,
      status,
      total,
      rider_id,
      riders (
        full_name,
        phone
      )
    `)
    .eq("business_id", context.businessId)
    .order("created_at", { ascending: false })
    .limit(50);

  const { data: logs } = await supabase
    .from("business_whatsapp_logs")
    .select("id, recipient_phone, recipient_type, message_type, created_at")
    .eq("business_id", context.businessId)
    .order("created_at", { ascending: false })
    .limit(15);

  return (
    <main className="mx-auto max-w-6xl space-y-7 p-4 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">
          WhatsApp notifications
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Prepare order updates for customers and riders. Each button opens
          WhatsApp with a message ready for review and sending.
        </p>
      </header>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Messages are not sent automatically. Review and send each message in
        WhatsApp. The activity list records when a message was opened, not
        whether it was successfully delivered or read.
      </div>

      {error ? (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Could not load orders: {error.message}
        </p>
      ) : !orders?.length ? (
        <p className="rounded-xl border p-6 text-sm text-slate-600">
          No orders are available yet.
        </p>
      ) : (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Recent orders
          </h2>

          {orders.map((order) => {
            const rider = Array.isArray(order.riders)
              ? order.riders[0]
              : order.riders;

            const customerName = order.customer_name || "Customer";
            const orderNumber = Number(order.order_number);
            const amount = Number(order.total ?? 0);

            return (
              <article
                key={order.id}
                className="space-y-4 rounded-xl border bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      Order #{orderNumber}
                    </h3>
                    <p className="text-sm text-slate-600">
                      {customerName} · {order.customer_phone}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-700">
                    {String(order.status).replaceAll("_", " ")}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {order.customer_phone && (
                    <>
                      <WhatsAppMessage
                        orderId={order.id}
                        phone={order.customer_phone}
                        recipientType="customer"
                        messageType="order_received"
                        message={messages.order_received(customerName, orderNumber)}
                      />

                      {["accepted", "rider_assigned", "picked_up", "on_the_way", "arriving"].includes(order.status) && (
                        <WhatsAppMessage
                          orderId={order.id}
                          phone={order.customer_phone}
                          recipientType="customer"
                          messageType="order_accepted"
                          message={messages.order_accepted(customerName, orderNumber)}
                        />
                      )}

                      {rider && (
                        <WhatsAppMessage
                          orderId={order.id}
                          phone={order.customer_phone}
                          recipientType="customer"
                          messageType="rider_assigned"
                          message={messages.rider_assigned(
                            customerName,
                            orderNumber,
                            rider.full_name
                          )}
                        />
                      )}

                      {order.status === "on_the_way" && (
                        <WhatsAppMessage
                          orderId={order.id}
                          phone={order.customer_phone}
                          recipientType="customer"
                          messageType="on_the_way"
                          message={messages.on_the_way(customerName, orderNumber)}
                        />
                      )}

                      {order.status === "arriving" && (
                        <WhatsAppMessage
                          orderId={order.id}
                          phone={order.customer_phone}
                          recipientType="customer"
                          messageType="arriving"
                          message={messages.arriving(customerName, orderNumber)}
                        />
                      )}

                      {order.status === "delivered" && (
                        <WhatsAppMessage
                          orderId={order.id}
                          phone={order.customer_phone}
                          recipientType="customer"
                          messageType="delivered"
                          message={messages.delivered(customerName, orderNumber)}
                        />
                      )}

                      {order.status === "delivered" && (
                        <WhatsAppMessage
                          orderId={order.id}
                          phone={order.customer_phone}
                          recipientType="customer"
                          messageType="payment_received"
                          message={messages.payment_received(
                            customerName,
                            orderNumber,
                            amount
                          )}
                        />
                      )}
                    </>
                  )}

                  {rider?.phone && (
                    <WhatsAppMessage
                      orderId={order.id}
                      phone={rider.phone}
                      recipientType="rider"
                      messageType="rider_assigned"
                      message={`Hello ${rider.full_name}, you are assigned to gas order #${orderNumber}. Please check your rider dashboard for delivery details.`}
                    />
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Recently opened messages
        </h2>

        {!logs?.length ? (
          <p className="rounded-xl border p-4 text-sm text-slate-500">
            No WhatsApp message activity recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="p-3">Recipient</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Message type</th>
                  <th className="p-3">Opened</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-t">
                    <td className="p-3 capitalize">{log.recipient_type}</td>
                    <td className="p-3">{log.recipient_phone}</td>
                    <td className="p-3">{log.message_type.replaceAll("_", " ")}</td>
                    <td className="p-3">
                      {new Date(log.created_at).toLocaleString("en-KE")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}