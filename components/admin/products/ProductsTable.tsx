
"use client";

import Link from "next/link";
import {
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  Package,
} from "lucide-react";

export type Product = {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
  is_published: boolean;
  image_url: string | null;
};

type ProductsTableProps = {
  products: Product[];
  actionId: string | null;
  onTogglePublish: (product: Product) => void;
  onDelete: (product: Product) => void;
};

export default function ProductsTable({
  products,
  actionId,
  onTogglePublish,
  onDelete,
}: ProductsTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-white">Our Products</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage products available in your club shop.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-xl bg-[#D9A441] px-5 py-3 text-center text-sm font-bold text-black transition hover:bg-[#edbd61]"
        >
          + Add Product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <Package className="mx-auto text-[#D9A441]/60" size={40} />
          <h3 className="mt-4 font-semibold text-white">
            No Products Yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Add your first product to the club shop.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="border-b border-white/10 bg-white/[0.025]">
              <tr className="text-xs uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {products.map((product) => {
                const busy = actionId === product.id;

                return (
                  <tr key={product.id} className="transition hover:bg-white/[0.02]">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            className="h-12 w-12 rounded-lg border border-white/10 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/5 text-[#D9A441]">
                            <Package size={20} />
                          </div>
                        )}

                        <span className="font-medium text-white">
                          {product.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-5 text-sm text-gray-300">
                      LKR {Number(product.price).toLocaleString()}
                    </td>

                    <td className="px-6 py-5 text-sm text-gray-300">
                      {product.stock_quantity}
                    </td>

                    <td className="px-6 py-5">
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

                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          title="Edit Product"
                          className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-[#D9A441]/40 hover:text-[#D9A441]"
                        >
                          <Pencil size={16} />
                        </Link>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onTogglePublish(product)}
                          title={product.is_published ? "Hide Product" : "Publish Product"}
                          className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-[#D9A441]/40 hover:text-[#D9A441] disabled:opacity-40"
                        >
                          {product.is_published ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onDelete(product)}
                          title="Delete Product"
                          className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-red-500/40 hover:text-red-400 disabled:opacity-40"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
