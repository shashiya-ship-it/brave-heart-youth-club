
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, RefreshCw } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import StatsCards from "@/components/admin/dashboard/StatsCards";
import ProductsTable, {
  type Product,
} from "@/components/admin/products/ProductsTable";

export default function AdminDashboard() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadDashboard() {
    const supabase = createClient();

    const { data, error: productError } = await supabase
      .from("products")
      .select("id, name, price, stock_quantity, is_published, image_url")
      .order("created_at", { ascending: false });

    if (productError) {
      setError(productError.message);
    } else {
      setProducts((data || []) as Product[]);
      setError("");
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function togglePublish(product: Product) {
    setActionId(product.id);
    setMessage("");
    setError("");

    const supabase = createClient();

    const { error: updateError } = await supabase
      .from("products")
      .update({ is_published: !product.is_published })
      .eq("id", product.id);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage(
        product.is_published
          ? "Product hidden successfully."
          : "Product published successfully."
      );

      await loadDashboard();
    }

    setActionId(null);
  }

  async function deleteProduct(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setActionId(product.id);
    setMessage("");
    setError("");

    const supabase = createClient();

    try {
      if (product.image_url) {
        const marker = "/storage/v1/object/public/products/";
        const markerIndex = product.image_url.indexOf(marker);

        if (markerIndex !== -1) {
          const encodedPath = product.image_url.substring(
            markerIndex + marker.length
          );

          const imagePath = decodeURIComponent(
            encodedPath.split("?")[0]
          );

          if (imagePath) {
            const { error: imageError } = await supabase.storage
              .from("products")
              .remove([imagePath]);

            if (imageError) {
              throw new Error(imageError.message);
            }
          }
        }
      }

      const { error: deleteError } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );

      setMessage("Product and its image deleted successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete product."
      );
    } finally {
      setActionId(null);
    }
  }

  async function refreshDashboard() {
    setLoading(true);
    setMessage("");
    setError("");
    await loadDashboard();
  }

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center text-[#D9A441]">
        <Loader2 className="mr-3 animate-spin" />
        Loading Shop Overview...
      </section>
    );
  }

  const published = products.filter(
    (product) => product.is_published
  ).length;

  const totalStock = products.reduce(
    (sum, product) => sum + product.stock_quantity,
    0
  );

  return (
    <section className="p-6 sm:p-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Shop Overview</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your club shop products.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black transition hover:bg-[#edbd5c]"
        >
          + Add Product
        </Link>
      </div>

      {message && (
        <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="mb-10">
        <StatsCards
          totalProducts={products.length}
          publishedProducts={published}
          totalStock={totalStock}
        />
      </div>

      <div className="mb-4 flex justify-end">
        <button
          onClick={refreshDashboard}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-400 transition hover:border-[#D9A441]/40 hover:text-[#D9A441]"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      <ProductsTable
        products={products}
        actionId={actionId}
        onTogglePublish={togglePublish}
        onDelete={deleteProduct}
      />

      <Link
        href="/"
        className="mt-8 inline-block text-sm text-[#D9A441] transition hover:text-white"
      >
        ← Back to Website
      </Link>
    </section>
  );
}
