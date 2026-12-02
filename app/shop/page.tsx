
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  ArrowLeft,
  ArrowRight,
  Package,
  ShoppingBag,
  Loader2,
  ShoppingCart,
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category: string | null;
  stock_quantity: number;
};

async function ShopContent() {
  await connection();

  const supabase = await createClient();

  const { data: products, error } = await supabase
    .from("products")
    .select(
      "id, name, description, price, image_url, category, stock_quantity"
    )
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#080808] text-[#F5F1E8]">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="group">
            <p className="text-lg font-black tracking-wide">BRAVE HEART</p>
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#D9A441]">
              YOUTH CLUB
            </p>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
          >
            <ArrowLeft size={16} />
            Back to Website
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 px-5 py-20 text-center sm:py-28">
        <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-[#D9A441]/10 blur-[100px]" />

        <div className="relative mx-auto max-w-3xl">
          <div className="mb-5 flex justify-center">
            <div className="rounded-2xl border border-[#D9A441]/30 bg-[#D9A441]/10 p-4">
              <ShoppingBag size={32} className="text-[#D9A441]" />
            </div>
          </div>

          <p className="mb-4 text-xs font-bold tracking-[0.35em] text-[#D9A441]">
            BRAVE HEART YOUTH CLUB WEGALLA
          </p>

          <h1 className="text-4xl font-black sm:text-6xl">
            OUR <span className="text-[#D9A441]">SHOP</span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
            Explore our club products and support Brave Heart Youth Club.
            ඔබට අවශ්‍ය භාණ්ඩ මෙතැනින් තෝරාගන්න.
          </p>
        </div>
      </section>

      {/* Products */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.25em] text-[#D9A441]">
              CLUB COLLECTION
            </p>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Available Products
            </h2>
          </div>

          <p className="text-sm text-gray-500">
            {products?.length ?? 0} Products
          </p>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center">
            <p className="font-semibold text-red-400">
              Unable to load products.
            </p>
            <p className="mt-2 text-sm text-gray-400">
              Please refresh the page and try again.
            </p>
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(products as Product[]).map((product) => (
              <article
                key={product.id}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111111] transition duration-300 hover:-translate-y-1 hover:border-[#D9A441]/50"
              >
                {/* Product Image */}
                <Link
                  href={`/shop/${product.id}`}
                  className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[#171717]"
                >
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-gray-600">
                      <Package size={48} strokeWidth={1.2} />
                      <span className="text-xs">No Image Available</span>
                    </div>
                  )}

                  <span className="absolute left-4 top-4 rounded-full border border-[#D9A441]/30 bg-black/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D9A441]">
                    {product.category || "General"}
                  </span>

                  {product.stock_quantity <= 0 && (
                    <span className="absolute bottom-4 right-4 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
                      Out of Stock
                    </span>
                  )}
                </Link>

                {/* Product Details */}
                <div className="p-5">
                  <Link href={`/shop/${product.id}`}>
                    <h3 className="text-lg font-bold transition hover:text-[#D9A441]">
                      {product.name}
                    </h3>
                  </Link>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-gray-400">
                    {product.description || "Quality club product."}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                        Price
                      </p>
                      <p className="mt-1 text-lg font-black text-[#D9A441]">
                        LKR {Number(product.price).toLocaleString("en-US")}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                        Stock
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-300">
                        {product.stock_quantity > 0
                          ? `${product.stock_quantity} Available`
                          : "Unavailable"}
                      </p>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link
                      href={`/shop/${product.id}`}
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-3 text-xs font-bold text-white transition hover:border-[#D9A441] hover:text-[#D9A441]"
                    >
                      View Product
                      <ArrowRight size={14} />
                    </Link>

                    <Link
                      href={`/shop/${product.id}`}
                      aria-disabled={product.stock_quantity <= 0}
                      className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-black transition ${
                        product.stock_quantity > 0
                          ? "bg-[#D9A441] text-black hover:bg-[#EDC36C]"
                          : "pointer-events-none cursor-not-allowed bg-gray-700 text-gray-400"
                      }`}
                    >
                      <ShoppingCart size={15} />
                      Buy Now
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#111111] px-6 py-20 text-center">
            <ShoppingBag
              size={48}
              className="mx-auto mb-5 text-[#D9A441]"
            />
            <h3 className="text-xl font-bold">No Products Available</h3>
            <p className="mt-3 text-sm text-gray-500">
              අපගේ Shop එකට ඉක්මනින්ම නව Products එකතු වේවි.
            </p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-5 py-8 text-center">
        <p className="text-xs tracking-wider text-gray-500">
          © 2026 BRAVE HEART YOUTH CLUB WEGALLA
        </p>
        <p className="mt-2 text-[10px] font-bold tracking-[0.25em] text-[#D9A441]">
          TOGETHER WE ARE STRONGER
        </p>
      </footer>
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D9A441]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
