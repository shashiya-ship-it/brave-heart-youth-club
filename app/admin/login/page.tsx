
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError || !data.user) {
        setError(loginError?.message || "Login failed. Please try again.");
        setLoading(false);
        return;
      }

      // Check existing Shop Admin permission
      const { data: admin, error: adminError } = await supabase
        .from("shop_admins")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      // Check Creator / Admin role from profiles
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, approval_status")
        .eq("id", data.user.id)
        .maybeSingle();

      if (adminError && profileError) {
        await supabase.auth.signOut();
        setError("Permission verification failed. Please try again.");
        setLoading(false);
        return;
      }

      const isShopAdmin = !!admin;

      const isCreatorOrAdmin =
        !!profile &&
        ["creator", "admin"].includes(profile.role) &&
        profile.approval_status === "approved";

      if (!isShopAdmin && !isCreatorOrAdmin) {
        await supabase.auth.signOut();

        setError(
          "This account does not have Admin or Creator permission."
        );

        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();

    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080808] px-5 py-16 text-[#F5F1E8]">

      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#D9A441]/10 blur-[130px]" />

      <div className="pointer-events-none absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-[#D9A441]/10 blur-[130px]" />

      <div className="relative w-full max-w-md">

        <Link
          href="/"
          className="mb-10 block text-center text-sm text-[#D9A441] transition hover:text-white"
        >
          ← Back to Website
        </Link>

        <div className="rounded-3xl border border-[#D9A441]/20 bg-[#111111] p-7 shadow-2xl shadow-black/40 sm:p-10">

          {/* Header */}
          <div className="mb-8 text-center">

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9A441]/30 bg-[#D9A441]/10">
              <ShieldCheck
                size={32}
                className="text-[#D9A441]"
              />
            </div>

            <p className="mb-2 text-xs font-semibold tracking-[0.3em] text-[#D9A441]">
              BRAVE HEART YOUTH CLUB
            </p>

            <h1 className="text-3xl font-bold tracking-wide">
              Admin Login
            </h1>

            <p className="mt-3 text-sm text-gray-400">
              Sign in to manage your club website.
            </p>

          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 transition focus-within:border-[#D9A441]">

                <Mail
                  size={18}
                  className="shrink-0 text-[#D9A441]"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  required
                  autoComplete="username"
                  className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-600"
                />

              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 transition focus-within:border-[#D9A441]">

                <LockKeyhole
                  size={18}
                  className="shrink-0 text-[#D9A441]"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-gray-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="shrink-0 text-gray-400 transition hover:text-[#D9A441]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#D9A441] py-4 text-sm font-bold text-black transition hover:bg-[#edbd5c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing In..." : "Sign In to Dashboard"}

              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="mt-8 border-t border-white/10 pt-6 text-center">

            <p className="text-xs leading-6 text-gray-500">
              Authorized Admins and Creators only.
              <br />
              Brave Heart Youth Club Wegalla
            </p>

          </div>

        </div>

      </div>

    </main>
  );
}
