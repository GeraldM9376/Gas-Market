import { requireActiveBusinessContext } from "@/lib/auth/business-context";
import { createClient } from "@/lib/supabase/server";

export async function getBusinessProducts() {
  const context = await requireActiveBusinessContext();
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
    .eq("business_id", context.businessId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load business products: ${error.message}`);
  }

  return {
    business: context,
    products: data ?? [],
  };
}