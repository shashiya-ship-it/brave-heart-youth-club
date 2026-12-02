
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, LockKeyhole, Mail, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    if (loginError || !data.user) {
      setError("Invalid email or password. Please try again.");
      setLoading(false);
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, approval_status")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      setError("Account profile not found. Please contact the club admin.");
      setLoading(false);
      return;
    }

    if (profile.approval_status !== "approved") {
      await supabase.auth.signOut();

      if (profile.approval_status === "rejected") {
        setError("Your registration was not approved. Please contact the club.");
      } else {
        setSuccess("Your account is waiting for Admin or Creator approval.");
      }

      setLoading(false);
      return;
    }

    if (profile.role === "admin" || profile.role === "creator") {
      router.push("/admin");
    } else {
      router.push("/");
    }

    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-4 py-12 text-[#F5F1E8]">
      <div className="w-full max-w-md rounded-2xl border border-[#D9A441]/20 bg-[#111111] p-7 shadow-2xl sm:p-9">
        <div className="mb-8 text-center">
          <p className="mb-3 text-sm font-semibold tracking-[0.3em] text-[#D9A441]">
            BRAVE HEART YOUTH CLUB
          </p>
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="mt-2 text-sm text-gray-400">
            Login to your club account
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Email Address
            </label>
            <div className="flex items-center rounded-lg border border-white/10 bg-black/40 px-3 focus-within:border-[#D9A441]">
              <Mail size={18} className="text-[#D9A441]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-transparent px-3 py-3 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Password
            </label>
            <div className="flex items-center rounded-lg border border-white/10 bg-black/40 px-3 focus-within:border-[#D9A441]">
              <LockKeyhole size={18} className="text-[#D9A441]" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-transparent px-3 py-3 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-[#D9A441]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3 text-sm text-yellow-400">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D9A441] py-3 font-bold text-black transition hover:bg-[#edbd60] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-gray-400">
          Don't have an account?{" "}
          <Link href="/signup" className="font-semibold text-[#D9A441] hover:underline">
            Sign Up
          </Link>
        </p>

        <Link
          href="/"
          className="mt-5 block text-center text-xs text-gray-500 hover:text-[#D9A441]"
        >
          ← Back to Home
        </Link>
      </div>
    </main>
  );
}
