export const instant = false;

import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";
import ProductManager from "./product-manager";

export default async function BusinessProductsPage() {
  const business = await requireActiveBusinessContext();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      description,
      category,
      brand,
      weight_kg,
      price,
      stock_quantity,
      image_url,
      is_active,
      created_at
    `)
    .eq("business_id", business.businessId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load products: ${error.message}`);
  }

  return <ProductManager products={data ?? []} />;
}