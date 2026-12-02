
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  PackagePlus,
} from "lucide-react";

export default function NewProductPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("General");
  const [stock, setStock] = useState("0");
  const [image, setImage] = useState<File | null>(null);
  const [isPublished, setIsPublished] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !price || !category.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(price) < 0 || Number(stock) < 0) {
      setError("Price and stock cannot be negative.");
      return;
    }

    setLoading(true);

    try {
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
        setError("You do not have admin permission.");
        return;
      }

      let imageUrl: string | null = null;

      if (image) {
        const safeName = image.name
          .replace(/[^a-zA-Z0-9.-]/g, "-");

        const filePath = `${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("products")
          .upload(filePath, image);

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: publicUrlData } = supabase.storage
          .from("products")
          .getPublicUrl(filePath);

        imageUrl = publicUrlData.publicUrl;
      }

      const { error: insertError } = await supabase
        .from("products")
        .insert({
          name: name.trim(),
          description: description.trim(),
          price: Number(price),
          category: category.trim(),
          stock_quantity: Number(stock),
          image_url: imageUrl,
          is_published: isPublished,
        });

      if (insertError) {
        throw new Error(insertError.message);
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080808] px-4 py-8 text-[#F5F1E8] sm:px-8">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/admin"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-xs font-bold tracking-[0.3em] text-[#D9A441]">
            BRAVE HEART YOUTH CLUB
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Add New Product
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Add a new product to your club shop.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-white/10 bg-[#111111] p-5 sm:p-8"
        >

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Product Name *
            </label>

            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter product name"
              className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm outline-none transition focus:border-[#D9A441]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Description
            </label>

            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your product..."
              className="w-full resize-none rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm outline-none transition focus:border-[#D9A441]"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Price (LKR) *
              </label>

              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1500"
                className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-[#D9A441]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Stock Quantity *
              </label>

              <input
                type="number"
                required
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="10"
                className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-[#D9A441]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Category *
            </label>

            <input
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="General, Clothing, Accessories..."
              className="w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm outline-none focus:border-[#D9A441]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Product Image
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#D9A441]/40 bg-[#080808] px-5 py-8 text-center transition hover:border-[#D9A441]">
              <ImagePlus size={32} className="mb-3 text-[#D9A441]" />

              <span className="text-sm font-semibold">
                {image ? image.name : "Choose Product Image"}
              </span>

              <span className="mt-2 text-xs text-gray-500">
                JPG, PNG or WEBP
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;

                  if (file && file.size > 5 * 1024 * 1024) {
                    setError("Image size must be less than 5MB.");
                    e.target.value = "";
                    setImage(null);
                    return;
                  }

                  setError("");
                  setImage(file);
                }}
              />
            </label>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#080808] p-4">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[#D9A441]"
            />

            <span>
              <span className="block text-sm font-semibold">
                Publish Product
              </span>
              <span className="text-xs text-gray-500">
                Make this product visible in Our Shop.
              </span>
            </span>
          </label>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-4 text-sm font-bold text-black transition hover:bg-[#edbd60] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving Product...
              </>
            ) : (
              <>
                <PackagePlus size={18} />
                Add Product
              </>
            )}
          </button>

        </form>
      </div>
    </main>
  );
}
