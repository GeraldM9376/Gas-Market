"use client";

import { useState } from "react";
import { logWhatsAppMessage } from "@/lib/business/whatsapp-actions";

type Props = {
  orderId: string;
  phone: string;
  recipientType: "customer" | "rider";
  messageType:
    | "order_received"
    | "order_accepted"
    | "rider_assigned"
    | "on_the_way"
    | "arriving"
    | "delivered"
    | "payment_received";
  message: string;
};

function toWhatsAppNumber(phone: string) {
  let digits = phone.replace(/\D/g, "");

  if (digits.startsWith("0")) {
    digits = `254${digits.slice(1)}`;
  } else if (digits.startsWith("7") || digits.startsWith("1")) {
    digits = `254${digits}`;
  }

  return digits;
}

export default function WhatsAppMessage({
  orderId,
  phone,
  recipientType,
  messageType,
  message,
}: Props) {
  const [status, setStatus] = useState("");

  const number = toWhatsAppNumber(phone);
  const validNumber = /^\d{10,15}$/.test(number);
  const href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  async function handleClick() {
    setStatus("Recording message activity...");

    const result = await logWhatsAppMessage({
      orderId,
      phone,
      recipientType,
      messageType,
    });

    setStatus(
      result.success
        ? "WhatsApp opened. Send the prepared message there."
        : `Message activity was not recorded: ${result.message}`
    );
  }

  if (!validNumber) {
    return (
      <span className="text-xs text-red-600">
        Invalid WhatsApp phone number
      </span>
    );
  }

  return (
    <div className="space-y-1">
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={handleClick}
        className="inline-flex rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white hover:bg-green-800"
      >
        WhatsApp {recipientType}
      </a>
      {status && (
        <p role="status" className="max-w-xs text-xs text-slate-500">
          {status}
        </p>
      )}
    </div>
  );
}