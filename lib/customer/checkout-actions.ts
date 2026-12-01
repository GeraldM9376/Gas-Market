"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type CheckoutState = {
  success: boolean;
  message: string;
  orderNumber?: number | string;
  trackingToken?: string;
  deliveryCode?: string;
  total?: number;
};

export async function createGuestOrder(
  _previousState: CheckoutState,
  formData: FormData
): Promise<CheckoutState> {
  const businessSlug = String(formData.get("businessSlug") ?? "").trim();
  const customerName = String(formData.get("customerName") ?? "").trim();
  const customerPhone = String(formData.get("customerPhone") ?? "").trim();
  const customerAddress = String(formData.get("customerAddress") ?? "").trim();
  const paymentMethod = String(formData.get("paymentMethod") ?? "").trim();

  const latitude = Number(formData.get("deliveryLatitude"));
  const longitude = Number(formData.get("deliveryLongitude"));

  if (!businessSlug || !customerName || !customerPhone || !customerAddress) {
    return { success: false, message: "Complete all customer and delivery details." };
  }

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      latitude < -90 || latitude > 90 ||
      longitude < -180 || longitude > 180) {
    return { success: false, message: "Share a valid delivery location before ordering." };
  }

  if (!["cash_on_delivery", "mpesa_on_delivery"].includes(paymentMethod)) {
    return { success: false, message: "Select a valid payment method." };
  }

  let items: { product_id: string; quantity: number }[];

  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { success: false, message: "Your cart could not be read. Refresh and try again." };
  }

  if (!Array.isArray(items) || items.length === 0 ||
      items.length > 30 ||
      items.some((item) =>
        !item ||
        typeof item.product_id !== "string" ||
        !/^[0-9a-f-]{36}$/i.test(item.product_id) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
      )) {
    return { success: false, message: "Your cart contains invalid items." };
  }

  const supabase = await createClient();

  const { data: coverage, error: coverageError } = await supabase.rpc(
    "validate_guest_delivery_zone",
    {
      p_business_slug: businessSlug,
      p_latitude: latitude,
      p_longitude: longitude,
    }
  );

  if (coverageError) {
    return { success: false, message: "Could not verify delivery coverage. Please try again." };
  }

  if (!coverage?.allowed) {
    return {
      success: false,
      message: coverage?.message ?? "This business does not deliver to your location.",
    };
  }

  const { data, error } = await supabase.rpc(
    "create_guest_order_and_save_location",
    {
      p_business_slug: businessSlug,
      p_customer_name: customerName,
      p_customer_phone: customerPhone,
      p_customer_address: customerAddress,
      p_payment_method: paymentMethod,
      p_items: items,
      p_latitude: latitude,
      p_longitude: longitude,
    }
  );

  if (error || !data) {
    return {
      success: false,
      message: error?.message ?? "Your order could not be created.",
    };
  }

  revalidatePath("/business/orders");

  return {
    success: true,
    message: "Order placed successfully. Delivery is free. Payment is due on delivery.",
    orderNumber: data.order_number,
    trackingToken: data.tracking_token,
    deliveryCode: data.delivery_code,
    total: Number(data.total),
  };
}