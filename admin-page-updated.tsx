
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingBag,
  Plus,
  LogOut,
  Boxes,
  Eye,
  Pencil,
  Trash2,
  EyeOff,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
  is_published: boolean;
  image_url: string | null;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadDashboard() {
    const supabase = createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      router.replace("/admin/login");
      return;
    }

    const { data: admin, error: adminError } = await supabase
      .from("shop_admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !admin) {
      await supabase.auth.signOut();
      router.replace("/admin/login");
      return;
    }

    setEmail(user.email || "");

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

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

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
      // 1. Delete the product image from Supabase Storage
      if (product.image_url) {
        const marker = "/storage/v1/object/public/products/";
        const imageUrl = product.image_url;

        const markerIndex = imageUrl.indexOf(marker);

        if (markerIndex !== -1) {
          const encodedPath = imageUrl.substring(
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
              throw new Error(
                `Image delete failed: ${imageError.message}`
              );
            }
          }
        }
      }

      // 2. Delete the product from the database
      const { error: deleteError } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      // 3. Update dashboard
      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );

      setMessage(
        "Product and its image deleted successfully!"
      );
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

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D9A441]">
        <Loader2 className="mr-3 animate-spin" />
        Loading Dashboard...
      </main>
    );
  }

  const published = products.filter(
    (p) => p.is_published
  ).length;

  const totalStock = products.reduce(
    (sum, product) => sum + product.stock_quantity,
    0
  );

  return (
    <main className="min-h-screen bg-[#080808] text-[#F5F1E8]">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/10 bg-[#101010] p-7 lg:block">
        <Link
          href="/"
          className="text-xl font-bold tracking-wider text-[#D9A441]"
        >
          BRAVE HEART
          <span className="mt-1 block text-xs font-normal tracking-[0.2em] text-gray-500">
            YOUTH CLUB
          </span>
        </Link>

        <p className="mb-4 mt-12 text-xs tracking-widest text-gray-600">
          MANAGEMENT
        </p>

        <div className="flex items-center gap-3 rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/10 px-4 py-3 text-sm text-[#D9A441]">
          <LayoutDashboard size={18} />
          Dashboard
        </div>

        <Link
          href="/admin"
          className="mt-3 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-white/5 hover:text-[#D9A441]"
        >
          <Package size={18} />
          Products
        </Link>

        <Link
          href="/admin/members"
          className="mt-3 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-white/5 hover:text-[#D9A441]"
        >
          <Users size={18} />
          Members
        </Link>

        <button
          onClick={logout}
          className="absolute bottom-8 flex items-center gap-3 text-sm text-gray-400 hover:text-red-400"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </aside>

      <div className="lg:ml-64">

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-6 sm:px-10">
          <div>
            <p className="text-xs tracking-[0.25em] text-[#D9A441]">
              BRAVE HEART YOUTH CLUB
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <p className="hidden text-xs text-gray-400 sm:block">
              {email}
            </p>

            <button
              onClick={logout}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 hover:text-red-400"
            >
              Logout
            </button>
          </div>
        </header>

        <section className="p-6 sm:p-10">

          {/* Overview */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                Shop Overview
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage your club shop products.
              </p>
            </div>

            <Link
              href="/admin/products/new"
              className="flex items-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-bold text-black hover:bg-[#edbd5c]"
            >
              <Plus size={18} />
              Add Product
            </Link>
          </div>

          {/* Notifications */}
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

          {/* Statistics */}
          <div className="mb-10 grid gap-5 sm:grid-cols-3">

            <div className="rounded-2xl border border-white/10 bg-[#111111] p-6">
              <ShoppingBag className="mb-5 text-[#D9A441]" size={24} />
              <p className="text-sm text-gray-400">Total Products</p>
              <p className="mt-2 text-3xl font-bold">
                {products.length}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111111] p-6">
              <Eye className="mb-5 text-[#D9A441]" size={24} />
              <p className="text-sm text-gray-400">Published Products</p>
              <p className="mt-2 text-3xl font-bold">
                {published}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111111] p-6">
              <Boxes className="mb-5 text-[#D9A441]" size={24} />
              <p className="text-sm text-gray-400">Total Stock</p>
              <p className="mt-2 text-3xl font-bold">
                {totalStock}
              </p>
            </div>

          </div>

          {/* Products Table */}
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-6">
              <div>
                <h2 className="font-semibold">Our Products</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Manage, edit and control your club shop products.
                </p>
              </div>

              <button
                onClick={() => {
                  setLoading(true);
                  loadDashboard();
                }}
                className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 transition hover:text-[#D9A441]"
              >
                <RefreshCw size={14} />
                Refresh
              </button>
            </div>

            {products.length === 0 ? (
              <div className="px-6 py-20 text-center">
                <Package
                  size={40}
                  className="mx-auto mb-4 text-[#D9A441]"
                />
                <h3 className="text-lg font-semibold">
                  No Products Yet
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Start by adding your first product.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">

                  <thead className="bg-white/[0.03] text-xs text-gray-500">
                    <tr>
                      <th className="p-5">PRODUCT</th>
                      <th className="p-5">PRICE</th>
                      <th className="p-5">STOCK</th>
                      <th className="p-5">STATUS</th>
                      <th className="p-5">ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product) => (
                      <tr
                        key={product.id}
                        className="border-t border-white/10"
                      >
                        <td className="p-5 font-medium">
                          {product.name}
                        </td>

                        <td className="p-5 text-[#D9A441]">
                          LKR {Number(product.price).toLocaleString()}
                        </td>

                        <td className="p-5">
                          {product.stock_quantity}
                        </td>

                        <td className="p-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              product.is_published
                                ? "bg-green-500/10 text-green-400"
                                : "bg-gray-500/10 text-gray-400"
                            }`}
                          >
                            {product.is_published ? "Published" : "Hidden"}
                          </span>
                        </td>

                        <td className="p-5">
                          <div className="flex items-center gap-2">

                            <Link
                              href={`/admin/products/${product.id}/edit`}
                              title="Edit Product"
                              className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-[#D9A441] hover:text-[#D9A441]"
                            >
                              <Pencil size={16} />
                            </Link>

                            <button
                              onClick={() => togglePublish(product)}
                              disabled={actionId === product.id}
                              title={
                                product.is_published
                                  ? "Hide Product"
                                  : "Publish Product"
                              }
                              className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-50"
                            >
                              {actionId === product.id ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : product.is_published ? (
                                <EyeOff size={16} />
                              ) : (
                                <Eye size={16} />
                              )}
                            </button>

                            <button
                              onClick={() => deleteProduct(product)}
                              disabled={actionId === product.id}
                              title="Delete Product"
                              className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-red-500 hover:text-red-400 disabled:opacity-50"
                            >
                              {actionId === product.id ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Trash2 size={16} />
                              )}
                            </button>

                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            )}

          </section>

          <Link
            href="/"
            className="mt-8 inline-block text-sm text-[#D9A441] hover:text-white"
          >
            ← Back to Website
          </Link>

        </section>
      </div>
    </main>
  );
}
