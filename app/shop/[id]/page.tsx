
"use client";

import { FormEvent, Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingBag,
  ShoppingCart,
  Package,
  Loader2,
  CheckCircle2,
  MapPin,
  Phone,
  UserRound,
  Minus,
  Plus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category: string | null;
  stock_quantity: number;
};

function ProductDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: productId } = use(params);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setLoadError("");

      const supabase = createClient();

      const { data, error } = await supabase
        .from("products")
        .select(
          "id, name, description, price, image_url, category, stock_quantity"
        )
        .eq("id", productId)
        .eq("is_published", true)
        .maybeSingle();

      if (!active) return;

      if (error || !data) {
        setLoadError("Product not found or currently unavailable.");
        setProduct(null);
      } else {
        setProduct(data as Product);
      }

      setLoading(false);
    }

    if (productId) {
      loadProduct();
    }

    return () => {
      active = false;
    };
  }, [productId]);

  const totalPrice = product ? Number(product.price) * quantity : 0;

  async function handleOrderSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!product) return;

    setOrderError("");
    setOrderId("");

    if (quantity < 1 || quantity > 20) {
      setOrderError("Please select a quantity between 1 and 20.");
      return;
    }

    if (quantity > product.stock_quantity) {
      setOrderError("Not enough stock available.");
      return;
    }

    setSubmitting(true);

    const supabase = createClient();

    const { data, error } = await supabase.rpc("place_shop_order", {
      p_product_id: product.id,
      p_customer_name: customerName.trim(),
      p_phone: phone.trim(),
      p_address: address.trim(),
      p_quantity: quantity,
      p_note: note.trim() || null,
    });

    setSubmitting(false);

    if (error) {
      setOrderError(
        error.message.replace("Error: ", "") ||
          "Unable to place your order. Please try again."
      );
      return;
    }

    setOrderId(data as string);

    setProduct((current) =>
      current
        ? {
            ...current,
            stock_quantity: current.stock_quantity - quantity,
          }
        : current
    );

    setCustomerName("");
    setPhone("");
    setAddress("");
    setQuantity(1);
    setNote("");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D9A441]">
        <Loader2 className="h-9 w-9 animate-spin" />
      </main>
    );
  }

  if (!product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-5 text-center text-[#F5F1E8]">
        <Package size={55} className="mb-5 text-[#D9A441]" />

        <h1 className="text-2xl font-black">Product Not Available</h1>

        <p className="mt-3 text-sm text-gray-400">{loadError}</p>

        <Link
          href="/shop"
          className="mt-7 flex items-center gap-2 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-black hover:bg-[#EDC36C]"
        >
          <ArrowLeft size={17} />
          Back to Shop
        </Link>
      </main>
    );
  }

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
            href="/shop"
            className="flex items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
          >
            <ArrowLeft size={16} />
            Back to Shop
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-10">
          <p className="mb-2 text-xs font-bold tracking-[0.3em] text-[#D9A441]">
            BRAVE HEART YOUTH CLUB WEGALLA
          </p>

          <h1 className="text-3xl font-black sm:text-4xl">
            PRODUCT <span className="text-[#D9A441]">DETAILS</span>
          </h1>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-2">
          {/* Product Information */}
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#111111]">
            <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#171717]">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="h-full w-full object-contain"
                />
              ) : (
                <Package size={90} className="text-gray-600" />
              )}

              <span className="absolute left-5 top-5 rounded-full border border-[#D9A441]/30 bg-black/80 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#D9A441]">
                {product.category || "General"}
              </span>
            </div>

            <div className="p-6 sm:p-8">
              <h2 className="text-2xl font-black sm:text-3xl">
                {product.name}
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-gray-400">
                {product.description ||
                  "Quality Brave Heart Youth Club product."}
              </p>

              <div className="mt-7 grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Price
                  </p>

                  <p className="mt-2 text-2xl font-black text-[#D9A441]">
                    LKR {Number(product.price).toLocaleString("en-US")}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Availability
                  </p>

                  <p
                    className={`mt-2 text-lg font-bold ${
                      product.stock_quantity > 0
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    {product.stock_quantity > 0
                      ? `${product.stock_quantity} Available`
                      : "Out of Stock"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Buy Now Form */}
          <div className="rounded-3xl border border-[#D9A441]/20 bg-[#111111] p-6 sm:p-8">
            <div className="mb-7">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A441]/10 text-[#D9A441]">
                <ShoppingCart size={23} />
              </div>

              <p className="text-xs font-bold tracking-[0.25em] text-[#D9A441]">
                PLACE YOUR ORDER
              </p>

              <h2 className="mt-2 text-2xl font-black">Buy Now</h2>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                ඔබගේ විස්තර ඇතුළත් කර Order එක Submit කරන්න.
              </p>
            </div>

            {orderId ? (
              <div className="rounded-2xl border border-green-500/20 bg-green-500/10 p-6">
                <CheckCircle2
                  size={42}
                  className="mb-4 text-green-400"
                />

                <h3 className="text-xl font-bold text-green-400">
                  Order Placed Successfully!
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-300">
                  ඔබගේ Order එක අපට ලැබුණා. Club Admin විසින් එය පරීක්ෂා කර
                  ඔබව සම්බන්ධ කරගනු ඇත.
                </p>

                <p className="mt-4 break-all text-xs text-gray-500">
                  Order ID: {orderId}
                </p>

                <Link
                  href="/shop"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 font-bold text-black transition hover:bg-[#EDC36C]"
                >
                  <ShoppingBag size={17} />
                  Continue Shopping
                </Link>
              </div>
            ) : product.stock_quantity <= 0 ? (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center">
                <Package size={38} className="mx-auto text-red-400" />

                <h3 className="mt-3 font-bold text-red-400">
                  Currently Out of Stock
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  This product is currently unavailable.
                </p>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">
                    Customer Name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      required
                      maxLength={100}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">
                    Contact Number
                  </label>

                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                    />

                    <input
                      required
                      type="tel"
                      minLength={7}
                      maxLength={20}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07X XXX XXXX"
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">
                    Delivery Address
                  </label>

                  <div className="relative">
                    <MapPin
                      size={18}
                      className="absolute left-4 top-4 text-gray-500"
                    />

                    <textarea
                      required
                      maxLength={1000}
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Enter your complete address"
                      className="w-full resize-y rounded-xl border border-white/10 bg-black/40 py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">
                    Quantity
                  </label>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      disabled={quantity <= 1}
                      onClick={() =>
                        setQuantity((q) => Math.max(1, q - 1))
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-white transition hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-30"
                    >
                      <Minus size={17} />
                    </button>

                    <span className="min-w-10 text-center text-lg font-bold">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      disabled={
                        quantity >= 20 ||
                        quantity >= product.stock_quantity
                      }
                      onClick={() =>
                        setQuantity((q) =>
                          Math.min(20, product.stock_quantity, q + 1)
                        )
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-white transition hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-30"
                    >
                      <Plus size={17} />
                    </button>

                    <span className="text-xs text-gray-500">
                      Maximum 20 items per order
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">
                    Additional Note (Optional)
                  </label>

                  <textarea
                    rows={2}
                    maxLength={500}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Any additional information..."
                    className="w-full resize-y rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]"
                  />
                </div>

                <div className="rounded-2xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-5">
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>Unit Price</span>

                    <span>
                      LKR {Number(product.price).toLocaleString("en-US")}
                    </span>
                  </div>

                  <div className="mt-3 flex justify-between text-sm text-gray-400">
                    <span>Quantity</span>
                    <span>{quantity}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="font-bold">Total Amount</span>

                    <span className="text-xl font-black text-[#D9A441]">
                      LKR {totalPrice.toLocaleString("en-US")}
                    </span>
                  </div>
                </div>

                {orderError && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                    {orderError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-4 font-black text-black transition hover:bg-[#EDC36C] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={19} className="animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={19} />
                      Confirm Order
                    </>
                  )}
                </button>

                <p className="text-center text-xs leading-5 text-gray-500">
                  Order එක submit කළ පසු Club Admin විසින් ඔබව සම්බන්ධ කරගනු
                  ඇත. මෙය online payment එකක් නොවේ.
                </p>
              </form>
            )}
          </div>
        </div>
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

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#080808] text-[#D9A441]">
          <Loader2 className="h-9 w-9 animate-spin" />
        </main>
      }
    >
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
