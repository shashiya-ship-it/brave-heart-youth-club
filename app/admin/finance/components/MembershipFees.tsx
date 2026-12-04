
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Users,
  Wallet,
  ShieldCheck,
  Crown,
  Undo2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Member = {
  id: string;
  full_name: string;
  email: string | null;
  role: "member" | "admin" | "creator";
  approval_status: string | null;
};

type Payment = {
  id: string;
  member_id: string;
  amount: number;
  paid_at: string;
  finance_transaction_id: string | null;
};

interface MembershipFeesProps {
  onPaymentChanged?: () => Promise<void>;
  canManageFinance: boolean;
}

const MONTHLY_FEE = 50;

function getCurrentMonth() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function formatDate(value: string) {
  return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
}

function getRoleLabel(role: Member["role"]) {
  if (role === "creator") return "Creator";
  if (role === "admin") return "Admin";
  return "Member";
}

export default function MembershipFees({
  onPaymentChanged,
  canManageFinance,
}: MembershipFeesProps) {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [members, setMembers] = useState<Member[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    const supabase = createClient();
    const paymentMonth = `${selectedMonth}-01`;

    const [membersResult, paymentsResult] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, email, role, approval_status")
        .in("role", ["member", "admin", "creator"])
        .order("full_name", { ascending: true }),

      supabase
        .from("membership_fee_payments")
        .select("id, member_id, amount, paid_at, finance_transaction_id")
        .eq("payment_month", paymentMonth),
    ]);

    if (membersResult.error) {
      setError(membersResult.error.message);
      setLoading(false);
      return;
    }

    if (paymentsResult.error) {
      setError(paymentsResult.error.message);
      setLoading(false);
      return;
    }

    const eligibleMembers = ((membersResult.data || []) as Member[]).filter(
      (person) =>
        person.role === "admin" ||
        person.role === "creator" ||
        (person.role === "member" &&
          person.approval_status === "approved")
    );

    setMembers(eligibleMembers);
    setPayments((paymentsResult.data || []) as Payment[]);
    setLoading(false);
  }, [selectedMonth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const paidMemberIds = new Set(
    payments.map((payment) => payment.member_id)
  );

  const paidCount = members.filter((member) =>
    paidMemberIds.has(member.id)
  ).length;

  const unpaidCount = members.length - paidCount;
  const collectedAmount = paidCount * MONTHLY_FEE;
  const pendingAmount = unpaidCount * MONTHLY_FEE;

  async function refreshAllData() {
    await Promise.all([
      loadData(),
      onPaymentChanged?.(),
    ]);
  }

  async function confirmPayment(member: Member) {
    if (
      !canManageFinance ||
      paidMemberIds.has(member.id) ||
      actionId !== null
    ) {
      return;
    }

    const monthLabel = new Date(
      `${selectedMonth}-01T00:00:00`
    ).toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    });

    const confirmed = window.confirm(
      `Confirm LKR 50 membership fee from ${member.full_name} (${getRoleLabel(member.role)}) for ${monthLabel}?\n\nThis will automatically add LKR 50 to Finance Income.`
    );

    if (!confirmed) return;

    setActionId(member.id);
    setError("");
    setMessage("");

    const supabase = createClient();

    const today = new Date();
    const paidAt = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const { error: paymentError } = await supabase.rpc(
      "record_membership_fee_payment",
      {
        p_member_id: member.id,
        p_payment_month: `${selectedMonth}-01`,
        p_paid_at: paidAt,
      }
    );

    if (paymentError) {
      setError(paymentError.message);
    } else {
      setMessage(
        `LKR 50 membership fee successfully recorded for ${member.full_name}. Finance Income has also been updated.`
      );

      await refreshAllData();
    }

    setActionId(null);
  }

  async function undoPayment(member: Member, payment: Payment) {
    if (!canManageFinance || actionId !== null) return;

    const monthLabel = new Date(
      `${selectedMonth}-01T00:00:00`
    ).toLocaleDateString("en-GB", {
      month: "long",
      year: "numeric",
    });

    const confirmed = window.confirm(
      `Are you sure you want to undo the membership payment of ${member.full_name} for ${monthLabel}?\n\nLKR ${payment.amount} will also be removed from Finance Income.\n\nThis person will become Unpaid again.`
    );

    if (!confirmed) return;

    setActionId(member.id);
    setError("");
    setMessage("");

    const supabase = createClient();

    const { error: undoError } = await supabase.rpc(
      "undo_membership_fee_payment",
      {
        p_payment_id: payment.id,
      }
    );

    if (undoError) {
      setError(undoError.message);
    } else {
      setMessage(
        `Payment for ${member.full_name} has been successfully undone. The related Finance Income transaction has also been removed.`
      );

      await refreshAllData();
    }

    setActionId(null);
  }

  return (
    <section className="mt-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-[#D9A441]">
            MEMBER FINANCIAL RECORDS
          </p>

          <h2 className="mt-2 text-2xl font-bold text-[#F5F1E8]">
            Membership Fees
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Monthly fee: LKR 50 per Member, Admin and Creator.
          </p>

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
              {canManageFinance ? "Payment Management Enabled" : "View Only"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={refreshAllData}
          disabled={loading || actionId !== null}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm text-gray-300 transition hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Month Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#111111] p-5">
        <div>
          <p className="text-sm font-semibold text-white">
            Select Payment Month
          </p>
          <p className="mt-1 text-xs text-gray-500">
            View payment records for a specific month.
          </p>
        </div>

        <input
          type="month"
          value={selectedMonth}
          onChange={(event) => setSelectedMonth(event.target.value)}
          className="rounded-xl border border-white/10 bg-[#080808] px-4 py-3 text-sm text-white outline-none focus:border-[#D9A441]"
        />
      </div>

      {/* Notifications */}
      {message && (
        <div className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-400">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#111111] p-5">
          <Users className="mb-4 text-[#D9A441]" size={23} />
          <p className="text-sm text-gray-400">Eligible People</p>
          <p className="mt-2 text-3xl font-bold text-white">
            {members.length}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Members, Admins & Creator
          </p>
        </div>

        <div className="rounded-2xl border border-green-500/20 bg-[#111111] p-5">
          <CheckCircle2 className="mb-4 text-green-400" size={23} />
          <p className="text-sm text-gray-400">Paid</p>
          <p className="mt-2 text-3xl font-bold text-green-400">
            {paidCount}
          </p>
        </div>

        <div className="rounded-2xl border border-yellow-500/20 bg-[#111111] p-5">
          <Clock className="mb-4 text-yellow-400" size={23} />
          <p className="text-sm text-gray-400">Unpaid</p>
          <p className="mt-2 text-3xl font-bold text-yellow-400">
            {unpaidCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#D9A441]/20 bg-[#111111] p-5">
          <Wallet className="mb-4 text-[#D9A441]" size={23} />
          <p className="text-sm text-gray-400">Collected Amount</p>
          <p className="mt-2 text-3xl font-bold text-[#D9A441]">
            LKR {collectedAmount.toLocaleString("en-LK")}
          </p>
        </div>
      </div>

      {/* Pending Amount */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-5">
        <div>
          <p className="text-sm font-semibold text-yellow-400">
            Outstanding Membership Fees
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Total unpaid amount for the selected month.
          </p>
        </div>

        <p className="text-2xl font-bold text-yellow-400">
          LKR {pendingAmount.toLocaleString("en-LK")}
        </p>
      </div>

      {/* Members Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
        <div className="border-b border-white/10 p-5">
          <h3 className="font-semibold text-white">
            Monthly Payment Records
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Each eligible person has a monthly fee of LKR 50.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-16 text-[#D9A441]">
            <Loader2 className="animate-spin" size={20} />
            Loading payment records...
          </div>
        ) : members.length === 0 ? (
          <div className="p-16 text-center">
            <Users className="mx-auto mb-4 text-[#D9A441]" size={35} />
            <p className="font-semibold text-white">
              No Eligible People Found
            </p>
            <p className="mt-2 text-sm text-gray-500">
              Approved members, admins and creator will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-white/[0.03] text-xs text-gray-500">
                <tr>
                  <th className="p-5">PERSON</th>
                  <th className="p-5">ROLE</th>
                  <th className="p-5">MONTHLY FEE</th>
                  <th className="p-5">PAYMENT STATUS</th>
                  <th className="p-5">PAYMENT DATE</th>
                  <th className="p-5">ACTION</th>
                </tr>
              </thead>

              <tbody>
                {members.map((member) => {
                  const payment = payments.find(
                    (item) => item.member_id === member.id
                  );

                  const isPaid = Boolean(payment);
                  const isBusy = actionId === member.id;

                  return (
                    <tr
                      key={member.id}
                      className="border-t border-white/10 transition hover:bg-white/[0.02]"
                    >
                      <td className="p-5">
                        <p className="font-semibold text-white">
                          {member.full_name || "Unnamed"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {member.email || "No email"}
                        </p>
                      </td>

                      <td className="p-5">
                        {member.role === "creator" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D9A441]/25 bg-[#D9A441]/10 px-3 py-1.5 text-xs font-semibold text-[#D9A441]">
                            <Crown size={13} />
                            Creator
                          </span>
                        ) : member.role === "admin" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-400">
                            <ShieldCheck size={13} />
                            Admin
                          </span>
                        ) : (
                          <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-gray-400">
                            Member
                          </span>
                        )}
                      </td>

                      <td className="p-5 font-semibold text-[#D9A441]">
                        LKR 50
                      </td>

                      <td className="p-5">
                        {isPaid ? (
                          <span className="inline-flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1.5 text-xs font-semibold text-green-400">
                            <CheckCircle2 size={14} />
                            Paid
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 rounded-full bg-yellow-500/10 px-3 py-1.5 text-xs font-semibold text-yellow-400">
                            <Clock size={14} />
                            Unpaid
                          </span>
                        )}
                      </td>

                      <td className="p-5 text-gray-400">
                        {payment ? formatDate(payment.paid_at) : "—"}
                      </td>

                      <td className="p-5">
                        {!canManageFinance ? (
                          <span className="text-xs text-white/30">
                            View Only
                          </span>
                        ) : isPaid && payment ? (
                          <button
                            type="button"
                            onClick={() => undoPayment(member, payment)}
                            disabled={isBusy || actionId !== null}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Undo2 size={14} />
                            )}
                            Undo Payment
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => confirmPayment(member)}
                            disabled={isBusy || actionId !== null}
                            className="flex items-center gap-2 rounded-lg bg-[#D9A441] px-3 py-2 text-xs font-bold text-black transition hover:bg-[#e9b957] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <CheckCircle2 size={14} />
                            )}
                            Mark as Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Information */}
      <div className="rounded-xl border border-[#D9A441]/15 bg-[#D9A441]/5 p-5">
        <p className="text-sm font-semibold text-[#D9A441]">
          Automatic Finance Integration
        </p>
        <p className="mt-2 text-xs leading-6 text-gray-400">
          When a payment is confirmed, LKR 50 is automatically recorded as
          Membership Fees income in Finance. If a payment is undone, its
          related Finance Income transaction is also removed. Only the
          Creator and selected Finance Admins can record or undo payments.
          Duplicate payments for the same person and month are prevented
          by the database.
        </p>
      </div>
    </section>
  );
}
