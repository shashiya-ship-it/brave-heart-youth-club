
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import MembershipFees from "./components/MembershipFees";
import FinanceAccessManager from "./components/FinanceAccessManager";

type Transaction = {
  id: string;
  type: "income" | "expense";
  title: string;
  amount: number;
  category: string;
  description: string | null;
  transaction_date: string;
  created_at: string;
};

const categories = {
  income: [
    "Donations",
    "Fundraising",
    "Sponsorship",
    "Shop Sales",
    "Other Income",
  ],
  expense: [
    "Club Activities",
    "Events",
    "Equipment",
    "Transport",
    "Food & Drinks",
    "Maintenance",
    "Other Expenses",
  ],
};

const emptyForm = {
  type: "income" as "income" | "expense",
  title: "",
  amount: "",
  category: "Donations",
  description: "",
  transaction_date: new Date().toISOString().split("T")[0],
};

export default function FinancePage() {
  const supabase = useMemo(() => createClient(), []);

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(emptyForm);

  const [isCreator, setIsCreator] = useState(false);
  const [canManageFinance, setCanManageFinance] = useState(false);
  const [permissionLoading, setPermissionLoading] = useState(true);

  // Load current user's Finance permissions
  const loadFinancePermissions = useCallback(async () => {
    setPermissionLoading(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setIsCreator(false);
      setCanManageFinance(false);
      setPermissionLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      setError(profileError.message);
      setIsCreator(false);
      setCanManageFinance(false);
      setPermissionLoading(false);
      return;
    }

    const creator = profile?.role === "creator";

    const { data: permission, error: permissionError } =
      await supabase.rpc("can_manage_finance");

    if (permissionError) {
      setError(permissionError.message);
      setIsCreator(creator);
      setCanManageFinance(false);
      setPermissionLoading(false);
      return;
    }

    setIsCreator(creator);
    setCanManageFinance(permission === true);
    setPermissionLoading(false);
  }, [supabase]);

  useEffect(() => {
    loadFinancePermissions();
  }, [loadFinancePermissions]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("finance_transactions")
      .select("*")
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setTransactions([]);
    } else {
      setTransactions((data || []) as Transaction[]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const totals = useMemo(() => {
    const income = transactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expenses = transactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return {
      income,
      expenses,
      balance: income - expenses,
    };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const matchesType = filter === "all" || item.type === filter;

      const searchText =
        `${item.title} ${item.category} ${item.description || ""}`.toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const date = new Date(item.transaction_date + "T00:00:00");
      const now = new Date();

      let matchesDate = true;

      if (dateFilter === "month") {
        matchesDate =
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear();
      }

      if (dateFilter === "year") {
        matchesDate = date.getFullYear() === now.getFullYear();
      }

      return matchesType && matchesSearch && matchesDate;
    });
  }, [transactions, filter, search, dateFilter]);

  function openAddForm(type: "income" | "expense") {
    if (!canManageFinance) return;

    setEditingId(null);

    setForm({
      ...emptyForm,
      type,
      category: type === "income" ? "Donations" : "Club Activities",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(item: Transaction) {
    if (!canManageFinance) return;

    if (
      item.category === "Membership Fees" &&
      item.description?.includes("Payment ID:")
    ) {
      setError(
        "Membership fee transactions must be managed through Membership Fees."
      );
      return;
    }

    setEditingId(item.id);

    setForm({
      type: item.type,
      title: item.title,
      amount: String(item.amount),
      category: item.category,
      description: item.description || "",
      transaction_date: item.transaction_date,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!canManageFinance || permissionLoading) {
      setError("You do not have permission to manage Finance.");
      return;
    }

    const amount = Number(form.amount);

    if (!form.title.trim() || !form.category || !form.transaction_date) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }

    if (form.category === "Membership Fees") {
      setError(
        "Membership fee payments must be recorded through Membership Fees Management."
      );
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      type: form.type,
      title: form.title.trim(),
      amount,
      category: form.category,
      description: form.description.trim() || null,
      transaction_date: form.transaction_date,
    };

    const result = editingId
      ? await supabase
          .from("finance_transactions")
          .update(payload)
          .eq("id", editingId)
      : await supabase
          .from("finance_transactions")
          .insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setSuccess(editingId ? "Transaction updated!" : "Transaction added!");
    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);

    await fetchTransactions();
  }

  async function deleteTransaction(id: string) {
    if (!canManageFinance || permissionLoading) return;

    const item = transactions.find((transaction) => transaction.id === id);

    if (
      item?.category === "Membership Fees" &&
      item.description?.includes("Payment ID:")
    ) {
      setError(
        "This payment is managed by Membership Fees and cannot be deleted here."
      );
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction? This action cannot be undone."
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("finance_transactions")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess("Transaction deleted successfully.");
    await fetchTransactions();
  }

  function isMembershipFeeTransaction(item: Transaction) {
    return (
      item.category === "Membership Fees" &&
      Boolean(item.description?.includes("Payment ID:"))
    );
  }

  function formatMoney(value: number) {
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      maximumFractionDigits: 2,
    }).format(value);
  }

  function formatDate(value: string) {
    return new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="min-h-screen bg-[#080808] px-4 py-8 text-[#F5F1E8] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-[#D9A441]">
              <Wallet size={16} />
              Club Management
            </div>

            <h1 className="text-3xl font-black sm:text-4xl">
              Finance <span className="text-[#D9A441]">Management</span>
            </h1>

            <p className="mt-2 text-sm text-white/45">
              Track your youth club income, expenses and financial records.
            </p>

            {!permissionLoading && (
              <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs">
                <ShieldCheck
                  size={13}
                  className={
                    canManageFinance ? "text-green-400" : "text-white/40"
                  }
                />
                <span
                  className={
                    canManageFinance ? "text-green-400" : "text-white/50"
                  }
                >
                  {isCreator
                    ? "Creator - Full Access"
                    : canManageFinance
                      ? "Finance Manager - Full Access"
                      : "Admin - View Only"}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={fetchTransactions}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-bold transition hover:border-[#D9A441]/50 hover:text-[#D9A441] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
            {success}
          </div>
        )}

        {/* Creator Finance Access Manager */}
        {!permissionLoading && isCreator && (
          <FinanceAccessManager />
        )}

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard
            title="Total Income"
            amount={formatMoney(totals.income)}
            icon={<TrendingUp size={22} />}
            color="green"
            description="All recorded club income"
          />

          <SummaryCard
            title="Total Expenses"
            amount={formatMoney(totals.expenses)}
            icon={<TrendingDown size={22} />}
            color="red"
            description="All recorded club expenses"
          />

          <SummaryCard
            title="Current Balance"
            amount={formatMoney(totals.balance)}
            icon={<Wallet size={22} />}
            color="gold"
            description="Income minus expenses"
          />
        </div>

        {/* Add Transaction */}
        {permissionLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#111111] p-6 text-sm text-white/40">
            <Loader2 size={18} className="animate-spin text-[#D9A441]" />
            Checking Finance permissions...
          </div>
        ) : canManageFinance ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => openAddForm("income")}
              className="group flex items-center justify-between rounded-2xl border border-green-500/20 bg-green-500/[0.06] p-5 text-left transition hover:border-green-500/50 hover:bg-green-500/[0.10]"
            >
              <div>
                <div className="text-sm font-bold text-green-400">
                  Add Income
                </div>
                <p className="mt-1 text-xs text-white/45">
                  Record money received by the club.
                </p>
              </div>

              <div className="rounded-xl bg-green-500/15 p-3 text-green-400 transition group-hover:scale-110">
                <Plus size={22} />
              </div>
            </button>

            <button
              type="button"
              onClick={() => openAddForm("expense")}
              className="group flex items-center justify-between rounded-2xl border border-red-500/20 bg-red-500/[0.06] p-5 text-left transition hover:border-red-500/50 hover:bg-red-500/[0.10]"
            >
              <div>
                <div className="text-sm font-bold text-red-400">
                  Add Expense
                </div>
                <p className="mt-1 text-xs text-white/45">
                  Record money spent by the club.
                </p>
              </div>

              <div className="rounded-xl bg-red-500/15 p-3 text-red-400 transition group-hover:scale-110">
                <Plus size={22} />
              </div>
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#111111] p-5">
            <p className="text-sm font-semibold text-white/70">
              View Only Access
            </p>
            <p className="mt-1 text-xs text-white/40">
              You can view club financial records. Only the Creator and
              selected Finance Admins can add, edit or delete transactions.
            </p>
          </div>
        )}

        {/* Membership Fees */}
        <MembershipFees
          onPaymentChanged={fetchTransactions}
          canManageFinance={canManageFinance && !permissionLoading}
        />

        {/* Transactions */}
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
          <div className="border-b border-white/10 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-xl font-black">
                  Transaction History
                </h2>
                <p className="mt-1 text-xs text-white/40">
                  View and manage all club financial transactions.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { value: "all", label: "All" },
                  { value: "income", label: "Income" },
                  { value: "expense", label: "Expenses" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFilter(option.value)}
                    className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                      filter === option.value
                        ? option.value === "income"
                          ? "bg-green-500 text-black"
                          : option.value === "expense"
                            ? "bg-red-500 text-black"
                            : "bg-[#D9A441] text-black"
                        : "bg-white/5 text-white/55 hover:bg-white/10"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search transactions..."
                  className="w-full rounded-xl border border-white/10 bg-black/30 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-white/25 focus:border-[#D9A441]/60"
                />
              </div>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-xl border border-white/10 bg-[#171717] px-4 py-3 text-sm text-white/70 outline-none focus:border-[#D9A441]/60"
              >
                <option value="all">All Dates</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-white/45">
              <Loader2
                className="animate-spin text-[#D9A441]"
                size={22}
              />
              Loading transactions...
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-[#D9A441]">
                <Receipt size={32} />
              </div>

              <h3 className="text-lg font-bold">
                No Transactions Found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-white/40">
                No financial records match your search. Add your first
                income or expense to get started.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-white/[0.025] text-[11px] uppercase tracking-wider text-white/35">
                    <tr>
                      <th className="px-6 py-4">Transaction</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4 text-right">Amount</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredTransactions.map((item) => (
                      <tr
                        key={item.id}
                        className="transition hover:bg-white/[0.025]"
                      >
                        <td className="px-6 py-5">
                          <p className="font-bold">{item.title}</p>

                          {item.description && (
                            <p className="mt-1 max-w-xs truncate text-xs text-white/35">
                              {item.description}
                            </p>
                          )}
                        </td>

                        <td className="px-6 py-5 text-sm text-white/55">
                          {item.category}
                        </td>

                        <td className="px-6 py-5 text-sm text-white/55">
                          {formatDate(item.transaction_date)}
                        </td>

                        <td className="px-6 py-5">
                          <TypeBadge type={item.type} />
                        </td>

                        <td
                          className={`px-6 py-5 text-right font-bold tabular-nums ${
                            item.type === "income"
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {item.type === "income" ? "+" : "-"}
                          {formatMoney(Number(item.amount))}
                        </td>

                        <td className="px-6 py-5">
                          {isMembershipFeeTransaction(item) ? (
                            <div className="flex justify-end">
                              <span className="rounded-lg border border-[#D9A441]/20 bg-[#D9A441]/10 px-3 py-2 text-xs font-semibold text-[#D9A441]">
                                Membership Fee
                              </span>
                            </div>
                          ) : canManageFinance && !permissionLoading ? (
                            <div className="flex justify-end gap-2">
                              <ActionButton
                                label="Edit"
                                onClick={() => openEditForm(item)}
                              >
                                <Pencil size={15} />
                              </ActionButton>

                              <ActionButton
                                label="Delete"
                                danger
                                onClick={() => deleteTransaction(item.id)}
                              >
                                <Trash2 size={15} />
                              </ActionButton>
                            </div>
                          ) : (
                            <div className="text-right text-xs text-white/30">
                              View Only
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 p-4 md:hidden">
                {filteredTransactions.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/10 bg-black/20 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-bold">{item.title}</p>
                        <p className="mt-1 text-xs text-white/40">
                          {item.category}
                        </p>
                      </div>

                      <TypeBadge type={item.type} />
                    </div>

                    {isMembershipFeeTransaction(item) && (
                      <p className="mt-2 text-[11px] text-[#D9A441]">
                        Automatically recorded membership payment
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        <p
                          className={`text-lg font-black ${
                            item.type === "income"
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {item.type === "income" ? "+" : "-"}
                          {formatMoney(Number(item.amount))}
                        </p>

                        <p className="mt-1 text-xs text-white/40">
                          {formatDate(item.transaction_date)}
                        </p>
                      </div>

                      {isMembershipFeeTransaction(item) ? (
                        <span className="text-xs font-semibold text-[#D9A441]">
                          Managed automatically
                        </span>
                      ) : canManageFinance && !permissionLoading ? (
                        <div className="flex gap-2">
                          <ActionButton
                            label="Edit"
                            onClick={() => openEditForm(item)}
                          >
                            <Pencil size={15} />
                          </ActionButton>

                          <ActionButton
                            label="Delete"
                            danger
                            onClick={() => deleteTransaction(item.id)}
                          >
                            <Trash2 size={15} />
                          </ActionButton>
                        </div>
                      ) : (
                        <span className="text-xs text-white/30">
                          View Only
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="border-t border-white/10 px-5 py-4 text-xs text-white/35">
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </div>
        </section>

        {/* Add/Edit Modal */}
        {showForm && canManageFinance && !permissionLoading && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
            <div className="my-auto w-full max-w-xl rounded-2xl border border-[#D9A441]/25 bg-[#111111] shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between border-b border-white/10 p-5 sm:p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
                    Finance Records
                  </p>

                  <h2 className="mt-1 text-xl font-black">
                    {editingId ? "Edit Transaction" : "Add Transaction"}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
                  aria-label="Close form"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        type: "income",
                        category: "Donations",
                      })
                    }
                    className={`rounded-xl border p-3 text-sm font-bold transition ${
                      form.type === "income"
                        ? "border-green-500 bg-green-500/10 text-green-400"
                        : "border-white/10 text-white/50"
                    }`}
                  >
                    <TrendingUp size={18} className="mx-auto mb-2" />
                    Income
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        type: "expense",
                        category: "Club Activities",
                      })
                    }
                    className={`rounded-xl border p-3 text-sm font-bold transition ${
                      form.type === "expense"
                        ? "border-red-500 bg-red-500/10 text-red-400"
                        : "border-white/10 text-white/50"
                    }`}
                  >
                    <TrendingDown size={18} className="mx-auto mb-2" />
                    Expense
                  </button>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-white/60">
                    Transaction Title *
                  </label>

                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="e.g. Donation received"
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#D9A441]/60"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-bold text-white/60">
                      Amount (LKR) *
                    </label>

                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.amount}
                      onChange={(e) =>
                        setForm({ ...form, amount: e.target.value })
                      }
                      placeholder="1500.00"
                      className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#D9A441]/60"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-white/60">
                      Category *
                    </label>

                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#171717] px-3 py-3 text-sm outline-none focus:border-[#D9A441]/60"
                    >
                      {categories[form.type].map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-white/60">
                    Transaction Date *
                  </label>

                  <input
                    required
                    type="date"
                    value={form.transaction_date}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        transaction_date: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#D9A441]/60 [color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-white/60">
                    Description
                  </label>

                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Optional notes about this transaction..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-[#D9A441]/60"
                  />
                </div>

                {error && (
                  <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">
                    {error}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 rounded-xl border border-white/10 px-5 py-3 text-sm font-bold text-white/60 transition hover:bg-white/5"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D9A441] px-5 py-3 text-sm font-black text-black transition hover:bg-[#e8b957] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Plus size={17} />
                    )}

                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update Transaction"
                        : "Save Transaction"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  amount,
  icon,
  color,
  description,
}: {
  title: string;
  amount: string;
  icon: React.ReactNode;
  color: "green" | "red" | "gold";
  description: string;
}) {
  const styles = {
    green: {
      icon: "bg-green-500/10 text-green-400",
      border: "hover:border-green-500/30",
      amount: "text-green-400",
    },
    red: {
      icon: "bg-red-500/10 text-red-400",
      border: "hover:border-red-500/30",
      amount: "text-red-400",
    },
    gold: {
      icon: "bg-[#D9A441]/10 text-[#D9A441]",
      border: "hover:border-[#D9A441]/30",
      amount: "text-[#D9A441]",
    },
  };

  return (
    <div
      className={`rounded-2xl border border-white/10 bg-[#111111] p-5 transition ${styles[color].border}`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-white/50">{title}</p>
        <div className={`rounded-xl p-3 ${styles[color].icon}`}>
          {icon}
        </div>
      </div>

      <p
        className={`mt-5 break-words text-2xl font-black sm:text-3xl ${styles[color].amount}`}
      >
        {amount}
      </p>

      <p className="mt-2 text-xs text-white/35">{description}</p>
    </div>
  );
}

function TypeBadge({ type }: { type: "income" | "expense" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
        type === "income"
          ? "bg-green-500/10 text-green-400"
          : "bg-red-500/10 text-red-400"
      }`}
    >
      {type === "income" ? (
        <ArrowUpRight size={12} />
      ) : (
        <ArrowDownRight size={12} />
      )}
      {type}
    </span>
  );
}

function ActionButton({
  children,
  label,
  onClick,
  danger = false,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`rounded-lg border p-2 transition ${
        danger
          ? "border-red-500/20 text-red-400 hover:bg-red-500/10"
          : "border-white/10 text-white/50 hover:border-[#D9A441]/40 hover:text-[#D9A441]"
      }`}
    >
      {children}
    </button>
  );
}
