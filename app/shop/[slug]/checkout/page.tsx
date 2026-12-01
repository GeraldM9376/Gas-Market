export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CheckoutForm from "./checkout-form";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function CheckoutPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, slug, status, is_open")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (!business) notFound();

  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, price, stock_quantity, weight_kg, category")
    .eq("business_id", business.id)
    .eq("is_active", true)
    .gt("stock_quantity", 0)
    .order("name");

  if (error) {
    return (
      <main className="mx-auto max-w-2xl p-6">
        <p className="text-red-700">Products could not be loaded. Please try again.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <header>
        <Link
          href={`/shop/${business.slug}`}
          className="text-sm text-blue-700 underline"
        >
          Back to {business.name}
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">Checkout</h1>
        <p className="mt-2 text-slate-600">
          {business.name} · Free delivery · Pay when your order arrives
        </p>
      </header>

      {!business.is_open ? (
        <div className="rounded-xl border p-5">
          <h2 className="font-semibold">This business is currently closed</h2>
          <p className="mt-1 text-sm text-slate-600">
            You can return when it reopens to place your order.
          </p>
        </div>
      ) : !products?.length ? (
        <div className="rounded-xl border p-5">
          <p>No products are currently available for ordering.</p>
        </div>
      ) : (
        <CheckoutForm businessSlug={business.slug} products={products} />
      )}
    </main>
  );
}