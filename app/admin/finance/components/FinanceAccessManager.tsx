
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  Loader2,
  RefreshCw,
  Check,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Admin = {
  id: string;
  full_name: string | null;
  email: string | null;
};

export default function FinanceAccessManager() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    const supabase = createClient();

    const [adminsResult, accessResult] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, full_name, email")
        .eq("role", "admin")
        .eq("approval_status", "approved")
        .order("full_name", { ascending: true }),

      supabase
        .from("finance_access_admins")
        .select("user_id"),
    ]);

    if (adminsResult.error) {
      setError(adminsResult.error.message);
      setLoading(false);
      return;
    }

    if (accessResult.error) {
      setError(accessResult.error.message);
      setLoading(false);
      return;
    }

    setAdmins((adminsResult.data || []) as Admin[]);
    setSelectedIds(
      (accessResult.data || []).map((item) => item.user_id)
    );

    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function toggleAccess(admin: Admin) {
    if (savingId !== null) return;

    const hasAccess = selectedIds.includes(admin.id);

    setSavingId(admin.id);
    setError("");
    setSuccess("");

    const supabase = createClient();

    const result = hasAccess
      ? await supabase
          .from("finance_access_admins")
          .delete()
          .eq("user_id", admin.id)
      : await supabase
          .from("finance_access_admins")
          .insert({ user_id: admin.id });

    if (result.error) {
      setError(result.error.message);
    } else {
      setSuccess(
        hasAccess
          ? `Finance access removed from ${admin.full_name || admin.email || "Admin"}.`
          : `Full Finance access granted to ${admin.full_name || admin.email || "Admin"}.`
      );

      await loadData();
    }

    setSavingId(null);
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#D9A441]/25 bg-[#111111]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#D9A441]/10 p-3 text-[#D9A441]">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="text-lg font-black text-white">
              Manage Finance Access
            </h2>
            <p className="mt-1 text-xs text-white/40">
              Select admins who can fully manage club finances.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading || savingId !== null}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-bold text-white/60 transition hover:border-[#D9A441]/50 hover:text-[#D9A441] disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap gap-3 text-xs">
          <span className="rounded-full bg-green-500/10 px-3 py-1.5 text-green-400">
            {selectedIds.length} Admin(s) with Full Access
          </span>

          <span className="rounded-full bg-white/5 px-3 py-1.5 text-white/50">
            {admins.length} Approved Admin(s)
          </span>
        </div>

        {error && (
          <p className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {success && (
          <p className="mb-4 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-300">
            {success}
          </p>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-12 text-sm text-white/45">
            <Loader2
              size={20}
              className="animate-spin text-[#D9A441]"
            />
            Loading admins...
          </div>
        ) : admins.length === 0 ? (
          <p className="py-10 text-center text-sm text-white/40">
            No approved admins found.
          </p>
        ) : (
          <div className="space-y-3">
            {admins.map((admin) => {
              const hasAccess = selectedIds.includes(admin.id);
              const isSaving = savingId === admin.id;

              return (
                <div
                  key={admin.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/20 p-4"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-white">
                      {admin.full_name || "Unnamed Admin"}
                    </p>

                    <p className="mt-1 break-all text-xs text-white/40">
                      {admin.email || "No email"}
                    </p>

                    <p
                      className={`mt-2 text-xs font-semibold ${
                        hasAccess
                          ? "text-green-400"
                          : "text-white/40"
                      }`}
                    >
                      {hasAccess ? "Full Finance Access" : "View Only"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleAccess(admin)}
                    disabled={savingId !== null}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      hasAccess
                        ? "border border-red-500/25 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                        : "bg-[#D9A441] text-black hover:bg-[#e9b957]"
                    }`}
                  >
                    {isSaving ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : hasAccess ? (
                      <X size={14} />
                    ) : (
                      <Check size={14} />
                    )}

                    {hasAccess ? "Remove Access" : "Grant Full Access"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-5 text-xs leading-6 text-white/35">
          Only the Creator can change these permissions. Admins without
          full access can view financial records but cannot add, edit,
          delete or manage membership payments.
        </p>
      </div>
    </section>
  );
}
