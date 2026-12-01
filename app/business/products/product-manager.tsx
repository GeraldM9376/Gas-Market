"use client";

import { useState, useTransition } from "react";
import PageHeading from "@/components/page-heading";
import {
  addBusinessProduct,
  setBusinessProductActive,
  updateBusinessProduct,
} from "@/lib/business/product-actions";

type Product = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  brand: string | null;
  weight_kg: number | null;
  price: number;
  stock_quantity: number;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
};

type Props = {
  products: Product[];
};

const categories = [
  { value: "refill", label: "Refill" },
  { value: "new_cylinder", label: "New cylinder" },
  { value: "exchange", label: "Exchange" },
  { value: "accessory", label: "Accessories" },
];

function categoryLabel(value: string) {
  return categories.find((item) => item.value === value)?.label ?? value;
}

export default function ProductManager({ products }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [weight, setWeight] = useState("6");
  const [category, setCategory] = useState("refill");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("0");
  const [notice, setNotice] = useState("");
  const [isPending, startTransition] = useTransition();

  function saveProduct(id: string) {
    const priceValue = Number(price);
    const stockValue = Number(stock);

    startTransition(async () => {
      const result = await updateBusinessProduct(id, {
        price: priceValue,
        stockQuantity: stockValue,
      });

      setNotice(result.message);

      if (result.success) {
        setEditing(null);
        window.location.reload();
      }
    });
  }

  function addProduct() {
    const priceValue = Number(newPrice);
    const stockValue = Number(newStock);
    const weightValue = weight === "other" ? null : Number(weight);

    startTransition(async () => {
      const result = await addBusinessProduct({
        name,
        brand,
        category: category as
          | "refill"
          | "new_cylinder"
          | "exchange"
          | "accessory",
        weightKg: weightValue,
        price: priceValue,
        stockQuantity: stockValue,
      });

      setNotice(result.message);

      if (result.success) {
        setName("");
        setBrand("");
        setNewPrice("");
        setNewStock("0");
        window.location.reload();
      }
    });
  }

  function toggleProduct(product: Product) {
    startTransition(async () => {
      const result = await setBusinessProductActive(
        product.id,
        !product.is_active
      );

      setNotice(result.message);

      if (result.success) {
        window.location.reload();
      }
    });
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <PageHeading
          eyebrow="Business catalogue"
          title="Products and pricing"
          description="Manage gas refills, new cylinders, exchanges, accessories, prices and inventory."
        />

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-gray-900">Product catalogue</h2>
              <p className="mt-1 text-sm text-gray-500">
                Changes are saved directly to your business catalogue.
              </p>
            </div>
            <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">
              {products.length} products
            </span>
          </div>

          {products.length === 0 ? (
            <div className="mt-5 rounded-lg border border-dashed border-gray-300 p-8 text-center">
              <h3 className="font-semibold text-gray-900">
                No products yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Add your first product using the form below.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-gray-900">
                          {product.name}
                        </h3>
                        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600">
                          {categoryLabel(product.category)}
                        </span>
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            product.is_active
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {product.is_active ? "Available" : "Unavailable"}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-gray-500">
                        {product.weight_kg
                          ? `${product.weight_kg}kg`
                          : "Other size"}
                        {product.brand ? ` · ${product.brand}` : ""}
                        {" · "}
                        Stock: {product.stock_quantity}
                      </p>

                      <p className="mt-2 text-lg font-bold text-gray-900">
                        KSh {Number(product.price).toLocaleString("en-KE")}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => {
                          setEditing(product.id);
                          setPrice(String(product.price));
                          setStock(String(product.stock_quantity));
                          setNotice("");
                        }}
                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Edit price / stock
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => toggleProduct(product)}
                        className={`rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50 ${
                          product.is_active
                            ? "border border-red-200 text-red-700 hover:bg-red-50"
                            : "bg-green-700 text-white hover:bg-green-800"
                        }`}
                      >
                        {product.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </div>

                  {editing === product.id && (
                    <div className="mt-4 grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3 sm:items-end">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Selling price (KSh)
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={price}
                          onChange={(event) => setPrice(event.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                          Stock quantity
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={stock}
                          onChange={(event) => setStock(event.target.value)}
                          className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => saveProduct(product.id)}
                          className="rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          Save changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(null)}
                          className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Add a product</h2>
          <p className="mt-1 text-sm text-gray-500">
            Add a product to your own business catalogue.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="productName" className="mb-2 block text-sm font-medium text-gray-700">
                Product name
              </label>
              <input
                id="productName"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. 6kg Cylinder Exchange"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="productBrand" className="mb-2 block text-sm font-medium text-gray-700">
                Brand (optional)
              </label>
              <input
                id="productBrand"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                placeholder="e.g. Total, K-Gas, Rubis"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="productWeight" className="mb-2 block text-sm font-medium text-gray-700">
                Cylinder size
              </label>
              <select
                id="productWeight"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              >
                <option value="6">6kg</option>
                <option value="13">13kg</option>
                <option value="22">22kg</option>
                <option value="50">50kg</option>
                <option value="other">Other / not applicable</option>
              </select>
            </div>

            <div>
              <label htmlFor="productCategory" className="mb-2 block text-sm font-medium text-gray-700">
                Product category
              </label>
              <select
                id="productCategory"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              >
                {categories.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="productPrice" className="mb-2 block text-sm font-medium text-gray-700">
                Selling price (KSh)
              </label>
              <input
                id="productPrice"
                type="number"
                min="1"
                value={newPrice}
                onChange={(event) => setNewPrice(event.target.value)}
                placeholder="Enter selling price"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="productStock" className="mb-2 block text-sm font-medium text-gray-700">
                Initial stock quantity
              </label>
              <input
                id="productStock"
                type="number"
                min="0"
                step="1"
                value={newStock}
                onChange={(event) => setNewStock(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={isPending}
            onClick={addProduct}
            className="mt-5 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Add product"}
          </button>
        </section>

        {notice && (
          <div
            role="status"
            className="mt-5 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800"
          >
            {notice}
          </div>
        )}

        <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm leading-6 text-gray-600">
            Deactivating a product hides it from new customer orders without
            deleting its historical order records. Stock and price changes
            are saved to your business catalogue.
          </p>
        </div>
      </div>
    </main>
  );
}