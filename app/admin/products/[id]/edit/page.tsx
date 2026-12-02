
"use client";

import { Suspense, useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  Save,
  Loader2,
  ImagePlus,
  X,
} from "lucide-react";

function EditProductContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("General");
  const [stock, setStock] = useState("");
  const [isPublished, setIsPublished] = useState(true);

  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  useEffect(() => {
    async function loadProduct() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/admin/login");
        return;
      }

      const { data: admin } = await supabase
        .from("shop_admins")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!admin) {
        router.replace("/admin/login");
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", params.id)
        .single();

      if (error || !data) {
        setError("Product එක සොයාගන්න බැහැ.");
        setLoading(false);
        return;
      }

      setName(data.name || "");
      setDescription(data.description || "");
      setPrice(String(data.price ?? ""));
      setCategory(data.category || "General");
      setStock(String(data.stock_quantity ?? 0));
      setIsPublished(data.is_published);
      setImageUrl(data.image_url || "");
      setPreview(data.image_url || "");

      setLoading(false);
    }

    loadProduct();
  }, [params.id, router, supabase]);

  function handleImageChange(file: File | null) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("කරුණාකර image file එකක් තෝරන්න.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image එක 5MB ට වඩා අඩු විය යුතුයි.");
      return;
    }

    setError("");
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    if (!name.trim()) {
      setError("Product name එක ඇතුළත් කරන්න.");
      setSaving(false);
      return;
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      setError("නිවැරදි price එකක් ඇතුළත් කරන්න.");
      setSaving(false);
      return;
    }

    if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
      setError("නිවැරදි stock quantity එකක් ඇතුළත් කරන්න.");
      setSaving(false);
      return;
    }

    try {
      let finalImageUrl = imageUrl;

      if (imageFile) {
        const extension = imageFile.name.split(".").pop() || "jpg";
        const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
        const filePath = `products/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("products")
          .upload(filePath, imageFile);

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: publicUrlData } = supabase.storage
          .from("products")
          .getPublicUrl(filePath);

        finalImageUrl = publicUrlData.publicUrl;
      }

      const { error: updateError } = await supabase
        .from("products")
        .update({
          name: name.trim(),
          description: description.trim(),
          price: Number(price),
          category: category.trim() || "General",
          stock_quantity: Number(stock),
          is_published: isPublished,
          image_url: finalImageUrl || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", params.id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      setMessage("Product successfully updated!");

      setTimeout(() => {
        router.push("/admin");
        router.refresh();
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Product update කරන්න බැරි වුණා."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D9A441]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] px-4 py-10 text-[#F5F1E8] sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/admin"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-xs font-bold tracking-[0.3em] text-[#D9A441]">
            BRAVE HEART YOUTH CLUB
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">
            Edit Product
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Update your shop product details.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-white/10 bg-[#111111] p-5 sm:p-8"
        >
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-400">
              {message}
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium">
              Product Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter product name"
              className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 text-white outline-none transition focus:border-[#D9A441]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter product description"
              className="w-full resize-y rounded-lg border border-white/10 bg-black px-4 py-3 text-white outline-none transition focus:border-[#D9A441]"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Price (LKR) *
              </label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 text-white outline-none focus:border-[#D9A441]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Stock Quantity *
              </label>
              <input
                required
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 text-white outline-none focus:border-[#D9A441]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Category
            </label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="General"
              className="w-full rounded-lg border border-white/10 bg-black px-4 py-3 text-white outline-none focus:border-[#D9A441]"
            />
          </div>

          <div>
            <label className="mb-3 block text-sm font-medium">
              Product Image
            </label>

            {preview ? (
              <div className="relative mb-4 inline-block">
                <img
                  src={preview}
                  alt="Product preview"
                  className="h-40 w-40 rounded-xl border border-white/10 object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPreview("");
                    setImageFile(null);
                    setImageUrl("");
                  }}
                  className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1.5 text-white"
                  aria-label="Remove image"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-black/40 px-5 py-10 text-center transition hover:border-[#D9A441]">
                <ImagePlus className="mb-3 text-[#D9A441]" size={32} />
                <span className="text-sm font-medium">
                  Upload Product Image
                </span>
                <span className="mt-1 text-xs text-gray-500">
                  PNG, JPG or WEBP (Maximum 5MB)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageChange(e.target.files?.[0] || null)
                  }
                />
              </label>
            )}

            {preview && (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:border-[#D9A441] hover:text-[#D9A441]">
                <ImagePlus size={16} />
                Change Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageChange(e.target.files?.[0] || null)
                  }
                />
              </label>
            )}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 p-4">
            <div>
              <p className="font-medium">Publish Product</p>
              <p className="mt-1 text-xs text-gray-500">
                Published products are visible in Our Shop.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsPublished(!isPublished)}
              className={`relative h-7 w-12 rounded-full transition ${
                isPublished ? "bg-[#D9A441]" : "bg-gray-700"
              }`}
              aria-label="Toggle publish status"
              aria-pressed={isPublished}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                  isPublished ? "left-6" : "left-1"
                }`}
              />
            </button>
          </div>

          <div className="flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#D9A441] px-6 py-3 font-bold text-black transition hover:bg-[#edbd60] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>

            <Link
              href="/admin"
              className="rounded-lg border border-white/10 px-6 py-3 text-center font-medium text-gray-300 transition hover:bg-white/5"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D9A441]">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      }
    >
      <EditProductContent />
    </Suspense>
  );
}
