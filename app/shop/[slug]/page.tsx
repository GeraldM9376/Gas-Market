export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function StorefrontPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, slug, description, logo_url, phone, whatsapp, address, is_open")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (!business) notFound();

  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, description, category, brand, weight_kg, price, stock_quantity, image_url")
    .eq("business_id", business.id)
    .eq("is_active", true)
    .gt("stock_quantity", 0)
    .order("name");

  if (error) {
    return (
      <main className="mx-auto max-w-6xl p-6">
        <p className="text-red-700">We could not load this store. Please try again later.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <header className="rounded-2xl bg-slate-900 p-8 text-white">
        <p className="text-sm font-medium text-slate-300">Gas delivery store</p>
        <h1 className="mt-2 text-3xl font-bold">{business.name}</h1>
        {business.description && (
          <p className="mt-3 max-w-2xl text-slate-300">{business.description}</p>
        )}
        {business.address && (
          <p className="mt-3 text-sm text-slate-300">{business.address}</p>
        )}
        <div className="mt-5 flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-white/10 px-3 py-1">
            Free delivery
          </span>
          <span className="rounded-full bg-white/10 px-3 py-1">
            Pay on delivery
          </span>
          <span className={`rounded-full px-3 py-1 ${business.is_open ? "bg-emerald-500/20" : "bg-red-500/20"}`}>
            {business.is_open ? "Open" : "Currently closed"}
          </span>
        </div>
      </header>

      <section>
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Available products</h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose your gas products and quantities.
            </p>
          </div>
          {products?.length ? (
            <Link
              href={`/shop/${business.slug}/checkout`}
              className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
            >
              Go to checkout
            </Link>
          ) : null}
        </div>

        {!products?.length ? (
          <div className="rounded-xl border p-8 text-center text-slate-600">
            No products are currently in stock.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article key={product.id} className="overflow-hidden rounded-2xl border bg-white">
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center bg-slate-100 text-sm text-slate-400">
                    Product image
                  </div>
                )}
                <div className="space-y-2 p-5">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    {product.category.replaceAll("_", " ")}
                  </p>
                  <h3 className="text-lg font-semibold text-slate-900">{product.name}</h3>
                  {product.description && (
                    <p className="text-sm text-slate-600">{product.description}</p>
                  )}
                  <p className="text-xl font-bold text-slate-900">
                    KSh {Number(product.price).toLocaleString("en-KE")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {product.stock_quantity} available
                    {product.weight_kg ? ` · ${product.weight_kg} kg` : ""}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {business.phone && (
        <footer className="border-t pt-5 text-sm text-slate-600">
          Contact {business.name}: {business.phone}
        </footer>
      )}
    </main>
  );
}