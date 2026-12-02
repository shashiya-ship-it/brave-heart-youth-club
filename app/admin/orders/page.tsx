
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShoppingCart,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  Loader2,
  MapPin,
  Phone,
  UserRound,
  CalendarDays,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type OrderStatus = "pending" | "confirmed" | "completed" | "cancelled";

type ShopOrder = {
  id: string;
  product_id: string | null;
  product_name: string;
  customer_name: string;
  phone: string;
  address: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  note: string | null;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
};

const statusOptions: {
  value: OrderStatus;
  label: string;
}[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

function formatMoney(amount: number) {
  return `LKR ${Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    pending: "border-yellow-500/20 bg-yellow-500/10 text-yellow-400",
    confirmed: "border-blue-500/20 bg-blue-500/10 text-blue-400",
    completed: "border-green-500/20 bg-green-500/10 text-green-400",
    cancelled: "border-red-500/20 bg-red-500/10 text-red-400",
  };

  const labels: Record<OrderStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    completed: "Completed",
    cancelled: "Cancelled",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    const supabase = createClient();

    const { data, error: fetchError } = await supabase
      .from("shop_orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setOrders((data || []) as ShopOrder[]);
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    const term = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesFilter =
        filter === "all" || order.status === filter;

      const matchesSearch =
        !term ||
        order.product_name.toLowerCase().includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        order.phone.toLowerCase().includes(term) ||
        order.id.toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((order) => order.status === "pending").length,
      confirmed: orders.filter((order) => order.status === "confirmed").length,
      completed: orders.filter((order) => order.status === "completed").length,
      cancelled: orders.filter((order) => order.status === "cancelled").length,
      revenue: orders
        .filter((order) => order.status === "completed")
        .reduce((sum, order) => sum + Number(order.total_amount), 0),
    };
  }, [orders]);

  async function updateStatus(order: ShopOrder, newStatus: OrderStatus) {
    if (newStatus === order.status) return;

    if (order.status === "cancelled" || order.status === "completed") {
      return;
    }

    if (
      newStatus === "cancelled" &&
      !window.confirm(
        "Cancel this order? The product stock will be restored automatically."
      )
    ) {
      return;
    }

    setUpdatingId(order.id);
    setError("");
    setSuccess("");

    const supabase = createClient();

    const { error: updateError } = await supabase.rpc(
      "admin_update_shop_order_status",
      {
        p_order_id: order.id,
        p_status: newStatus,
      }
    );

    if (updateError) {
      setError(updateError.message);
      setUpdatingId(null);
      return;
    }

    setOrders((current) =>
      current.map((item) =>
        item.id === order.id
          ? { ...item, status: newStatus }
          : item
      )
    );

    setSuccess(`Order status updated to ${newStatus}.`);
    setUpdatingId(null);
  }

  const statCards = [
    {
      label: "Total Orders",
      value: stats.total,
      icon: ShoppingCart,
      color: "text-[#D9A441]",
      bg: "bg-[#D9A441]/10",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    {
      label: "Confirmed",
      value: stats.confirmed,
      icon: Package,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-[#080808] px-5 py-8 text-[#F5F1E8] sm:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.25em] text-[#D9A441]">
              SHOP MANAGEMENT
            </p>
            <h1 className="text-3xl font-black sm:text-4xl">
              Orders <span className="text-[#D9A441]">Management</span>
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              View and manage customer product orders.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111111] px-4 py-3 text-sm font-semibold text-gray-300 transition hover:border-[#D9A441]/50 hover:text-[#D9A441] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.label}
                className="rounded-2xl border border-white/10 bg-[#111111] p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500">{card.label}</p>
                    <p className="mt-2 text-3xl font-black">
                      {card.value}
                    </p>
                  </div>

                  <div className={`rounded-xl p-3 ${card.bg}`}>
                    <Icon size={22} className={card.color} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Completed Revenue */}
        <div className="mb-8 rounded-2xl border border-[#D9A441]/20 bg-[#D9A441]/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Completed Orders Revenue
          </p>
          <p className="mt-2 text-2xl font-black text-[#D9A441]">
            {formatMoney(stats.revenue)}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Total value of completed orders only.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 rounded-2xl border border-white/10 bg-[#111111] p-4">
          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, phone, product or order ID..."
              className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#D9A441]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { value: "all", label: "All Orders" },
              { value: "pending", label: "Pending" },
              { value: "confirmed", label: "Confirmed" },
              { value: "completed", label: "Completed" },
              { value: "cancelled", label: "Cancelled" },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  filter === item.value
                    ? "bg-[#D9A441] text-black"
                    : "border border-white/10 bg-black/30 text-gray-400 hover:border-[#D9A441]/40 hover:text-[#D9A441]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Orders */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-[#D9A441]">
            <Loader2 size={25} className="animate-spin" />
            <span className="text-sm">Loading orders...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#111111] px-6 py-20 text-center">
            <ShoppingCart
              size={48}
              className="mx-auto mb-5 text-[#D9A441]"
            />
            <h2 className="text-xl font-bold">No Orders Found</h2>
            <p className="mt-3 text-sm text-gray-500">
              {orders.length === 0
                ? "Customer orders will appear here."
                : "Try changing your search or filter."}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => {
              const isLocked =
                order.status === "completed" ||
                order.status === "cancelled";

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                    <div>
                      <p className="text-xs text-gray-500">Order ID</p>
                      <p className="mt-1 break-all font-mono text-xs text-gray-300">
                        {order.id}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge status={order.status} />

                      <div className="relative">
                        <select
                          value={order.status}
                          disabled={isLocked || updatingId === order.id}
                          onChange={(e) =>
                            updateStatus(
                              order,
                              e.target.value as OrderStatus
                            )
                          }
                          className="appearance-none rounded-lg border border-white/10 bg-black/50 py-2 pl-3 pr-9 text-xs font-semibold text-gray-300 outline-none transition focus:border-[#D9A441] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {statusOptions.map((option) => (
                            <option
                              key={option.value}
                              value={option.value}
                            >
                              {option.label}
                            </option>
                          ))}
                        </select>

                        {updatingId === order.id ? (
                          <Loader2
                            size={14}
                            className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-[#D9A441]"
                          />
                        ) : (
                          <ChevronDown
                            size={14}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-6 p-5 lg:grid-cols-2">
                    {/* Customer */}
                    <div>
                      <p className="mb-4 text-xs font-bold uppercase tracking-wider text-[#D9A441]">
                        Customer Information
                      </p>

                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <UserRound
                            size={17}
                            className="mt-0.5 shrink-0 text-gray-500"
                          />
                          <div>
                            <p className="text-sm font-semibold">
                              {order.customer_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              Customer
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <Phone
                            size={17}
                            className="mt-0.5 shrink-0 text-gray-500"
                          />
                          <a
                            href={`tel:${order.phone}`}
                            className="text-sm text-gray-300 transition hover:text-[#D9A441]"
                          >
                            {order.phone}
                          </a>
                        </div>

                        <div className="flex items-start gap-3">
                          <MapPin
                            size={17}
                            className="mt-0.5 shrink-0 text-gray-500"
                          />
                          <p className="whitespace-pre-line text-sm leading-6 text-gray-300">
                            {order.address}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Product */}
                    <div>
                      <p className="mb-4 text-xs font-bold uppercase tracking-wider text-[#D9A441]">
                        Order Details
                      </p>

                      <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-bold">{order.product_name}</p>
                            <p className="mt-1 text-xs text-gray-500">
                              {formatMoney(Number(order.unit_price))} ×{" "}
                              {order.quantity}
                            </p>
                          </div>

                          <Package
                            size={22}
                            className="shrink-0 text-[#D9A441]"
                          />
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                          <span className="text-sm text-gray-400">
                            Total Amount
                          </span>
                          <span className="text-lg font-black text-[#D9A441]">
                            {formatMoney(Number(order.total_amount))}
                          </span>
                        </div>
                      </div>

                      {order.note && (
                        <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-4">
                          <p className="text-xs font-bold text-gray-500">
                            CUSTOMER NOTE
                          </p>
                          <p className="mt-2 whitespace-pre-line text-sm text-gray-300">
                            {order.note}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <CalendarDays size={15} />
                      {formatDate(order.created_at)}
                    </div>

                    <div className="text-xs text-gray-500">
                      {isLocked
                        ? order.status === "completed"
                          ? "Order completed"
                          : "Stock restored if product still exists"
                        : "Update status using the dropdown above"}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-6 text-center text-xs text-gray-600">
          Showing {filteredOrders.length} of {orders.length} orders
        </p>
      </div>
    </div>
  );
}
