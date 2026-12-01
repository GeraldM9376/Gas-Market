"use server";

import { revalidatePath } from "next/cache";
import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";

type ProductCategory =
  | "refill"
  | "new_cylinder"
  | "exchange"
  | "accessory";

export async function addBusinessProduct(input: {
  name: string;
  brand: string;
  category: ProductCategory;
  weightKg: number | null;
  price: number;
  stockQuantity: number;
}) {
  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  const name = input.name.trim();

  if (!name || name.length > 120) {
    return { success: false, message: "Enter a valid product name." };
  }

  if (!Number.isFinite(input.price) || input.price <= 0) {
    return { success: false, message: "Enter a valid selling price." };
  }

  if (
    !Number.isInteger(input.stockQuantity) ||
    input.stockQuantity < 0
  ) {
    return { success: false, message: "Stock quantity must be zero or more." };
  }

  if (
    input.weightKg !== null &&
    (!Number.isFinite(input.weightKg) || input.weightKg <= 0)
  ) {
    return { success: false, message: "Enter a valid cylinder size." };
  }

  const { error } = await supabase.from("products").insert({
    business_id: business.businessId,
    name,
    brand: input.brand.trim() || null,
    category: input.category,
    weight_kg: input.weightKg,
    price: input.price,
    stock_quantity: input.stockQuantity,
    is_active: true,
  });

  if (error) {
    return {
      success: false,
      message: `Unable to add product: ${error.message}`,
    };
  }

  revalidatePath("/business/products");
  revalidatePath("/business/dashboard");

  return { success: true, message: "Product added successfully." };
}

export async function updateBusinessProduct(
  productId: string,
  input: {
    price: number;
    stockQuantity: number;
  }
) {
  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  if (!productId) {
    return { success: false, message: "Invalid product." };
  }

  if (!Number.isFinite(input.price) || input.price <= 0) {
    return { success: false, message: "Enter a valid selling price." };
  }

  if (
    !Number.isInteger(input.stockQuantity) ||
    input.stockQuantity < 0
  ) {
    return { success: false, message: "Stock quantity must be zero or more." };
  }

  const { data, error } = await supabase
    .from("products")
    .update({
      price: input.price,
      stock_quantity: input.stockQuantity,
    })
    .eq("id", productId)
    .eq("business_id", business.businessId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      success: false,
      message: error?.message ?? "Product not found or access denied.",
    };
  }

  revalidatePath("/business/products");
  revalidatePath("/business/dashboard");

  return { success: true, message: "Product updated successfully." };
}

export async function setBusinessProductActive(
  productId: string,
  active: boolean
) {
  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  if (!productId) {
    return { success: false, message: "Invalid product." };
  }

  const { data, error } = await supabase
    .from("products")
    .update({ is_active: active })
    .eq("id", productId)
    .eq("business_id", business.businessId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      success: false,
      message: error?.message ?? "Product not found or access denied.",
    };
  }

  revalidatePath("/business/products");
  revalidatePath("/business/dashboard");

  return {
    success: true,
    message: active ? "Product activated." : "Product deactivated.",
  };
}