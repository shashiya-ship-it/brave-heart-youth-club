
"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Menu,
  X,
  ArrowUpRight,
  UserRound,
  LogIn,
  UserPlus,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  Clock,
  Loader2,
  MessageCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Activities", href: "/activities" },
  { name: "Events", href: "/events" },
  { name: "Gallery", href: "/gallery" },
  { name: "Members", href: "/members" },
  { name: "Our Shop", href: "/shop" },
  { name: "About Us", href: "/about" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [approvalStatus, setApprovalStatus] = useState("");
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0);

  const isAdmin = role === "admin" || role === "creator";
  const isApproved = approvalStatus === "approved";

  // Check Supabase Authentication
  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function syncUser(user: {
      id: string;
      email?: string;
    } | null) {
      if (!active) return;

      if (!user) {
        setIsLoggedIn(false);
        setUserId("");
        setEmail("");
        setRole("");
        setApprovalStatus("");
        setUnreadCount(0);
        setCheckingAuth(false);
        return;
      }

      setIsLoggedIn(true);
      setUserId(user.id);
      setEmail(user.email || "");

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role, approval_status")
        .eq("id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error || !profile) {
        setRole("");
        setApprovalStatus("");
      } else {
        setRole(profile.role || "member");
        setApprovalStatus(profile.approval_status || "pending");
      }

      setCheckingAuth(false);
    }

    async function initializeAuth() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      await syncUser(user);
    }

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      syncUser(session?.user || null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch unread message count
  const updateUnreadCount = useCallback(async () => {
    if (!userId || !isLoggedIn || (!isApproved && !isAdmin)) {
      setUnreadCount(0);
      return;
    }

    if (pathname === "/messages") {
      setUnreadCount(0);
      return;
    }

    const supabase = createClient();

    const { data: readStatus, error: readError } = await supabase
      .from("member_chat_reads")
      .select("last_read_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (readError) {
      console.error("Unable to fetch chat read status:", readError.message);
      return;
    }

    const lastReadAt =
      readStatus?.last_read_at || "1970-01-01T00:00:00.000Z";

    const { count, error: countError } = await supabase
      .from("member_messages")
      .select("id", { count: "exact", head: true })
      .neq("user_id", userId)
      .gt("created_at", lastReadAt);

    if (countError) {
      console.error("Unable to fetch unread messages:", countError.message);
      return;
    }

    setUnreadCount(count || 0);
  }, [userId, isLoggedIn, isApproved, isAdmin, pathname]);

  // Update count when route changes and listen for new messages
  useEffect(() => {
    if (!userId || !isLoggedIn || (!isApproved && !isAdmin)) {
      setUnreadCount(0);
      return;
    }

    updateUnreadCount();

    const supabase = createClient();

    const channel = supabase
      .channel(`navbar-unread-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "member_messages",
        },
        () => {
          updateUnreadCount();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [
    userId,
    isLoggedIn,
    isApproved,
    isAdmin,
    pathname,
    updateUnreadCount,
  ]);

  // Logout
  async function handleLogout() {
    setLoggingOut(true);

    const supabase = createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
      return;
    }

    setIsAuthOpen(false);
    setIsOpen(false);
    setUnreadCount(0);

    router.replace("/");
    router.refresh();
  }

  // Members Chat Link
  function renderChatLink(mobile = false) {
    if (!isLoggedIn || (!isApproved && !isAdmin)) {
      return null;
    }

    return (
      <Link
        href="/messages"
        onClick={() => {
          setIsOpen(false);
          setIsAuthOpen(false);
        }}
        className={`relative flex items-center gap-2 whitespace-nowrap font-medium text-white/70 transition hover:text-[#D9A441] ${
          mobile ? "w-fit text-sm" : "text-sm"
        }`}
      >
        <MessageCircle size={mobile ? 17 : 16} />
        Messages

        {unreadCount > 0 && (
          <span className="flex min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold leading-tight text-white shadow-lg shadow-red-500/20">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Link>
    );
  }

  // Account Dropdown
  function renderAccountMenu(mobile = false) {
    return (
      <div className="relative shrink-0">
        <button
          onClick={() => setIsAuthOpen(!isAuthOpen)}
          className={`flex items-center gap-2 whitespace-nowrap rounded-full border border-[#D9A441]/60 font-semibold text-[#D9A441] transition hover:bg-[#D9A441]/10 ${
            mobile ? "px-3 py-2 text-xs" : "px-4 py-2.5 text-sm"
          }`}
          aria-expanded={isAuthOpen}
        >
          {checkingAuth ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <UserRound size={mobile ? 15 : 16} />
          )}

          {checkingAuth
            ? "Checking..."
            : isLoggedIn
              ? isAdmin && isApproved
                ? "Admin Account"
                : isApproved
                  ? "My Account"
                  : "Pending Approval"
              : mobile
                ? "Account"
                : "Login / Sign Up"}

          <ChevronDown
            size={14}
            className={`transition-transform ${
              isAuthOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isAuthOpen && !checkingAuth && (
          <div className="absolute right-0 top-full z-[60] mt-3 w-56 rounded-xl border border-white/10 bg-[#111111] p-2 shadow-2xl">
            {isLoggedIn ? (
              <>
                <div className="border-b border-white/10 px-4 py-3">
                  <p className="truncate text-xs font-medium text-white">
                    {email}
                  </p>

                  <p className="mt-1 text-[11px] text-gray-500">
                    {isAdmin && isApproved
                      ? "Administrator"
                      : isApproved
                        ? "Approved Member"
                        : "Membership Pending"}
                  </p>
                </div>

                {isApproved ? (
                  <Link
                    href={isAdmin ? "/admin" : "/members"}
                    onClick={() => {
                      setIsAuthOpen(false);
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white/80 transition hover:bg-white/5 hover:text-[#D9A441]"
                  >
                    {isAdmin ? (
                      <LayoutDashboard size={17} />
                    ) : (
                      <ShieldCheck size={17} />
                    )}
                    {isAdmin ? "Admin Dashboard" : "My Account"}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-3 text-sm text-yellow-500">
                    <Clock size={17} />
                    Waiting for Approval
                  </div>
                )}

                <Link
                  href="/profile"
                  onClick={() => {
                    setIsAuthOpen(false);
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white/80 transition hover:bg-white/5 hover:text-[#D9A441]"
                >
                  <UserRound size={17} />
                  My Profile
                </Link>

                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  {loggingOut ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <LogOut size={17} />
                  )}
                  {loggingOut ? "Signing Out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => {
                    setIsAuthOpen(false);
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white/80 transition hover:bg-white/5 hover:text-[#D9A441]"
                >
                  <LogIn size={17} />
                  Login
                </Link>

                <Link
                  href="/signup"
                  onClick={() => {
                    setIsAuthOpen(false);
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-[#D9A441] transition hover:bg-[#D9A441]/10"
                >
                  <UserPlus size={17} />
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-[#080808]/95 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center"
          aria-label="Brave Heart Youth Club Home"
        >
          <Image
            src="/logo/brave-heart-logo.webp"
            alt="Brave Heart Youth Club Wegalla Official Logo"
            width={280}
            height={210}
            priority
            className="h-12 w-auto object-contain sm:h-14"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center justify-end gap-4 xl:flex 2xl:gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => {
                setIsOpen(false);
                setIsAuthOpen(false);
              }}
              className={`whitespace-nowrap text-sm font-medium transition hover:text-[#D9A441] ${
                pathname === link.href
                  ? "text-[#D9A441]"
                  : "text-white/70"
              }`}
            >
              {link.name}
            </Link>
          ))}

          {renderChatLink()}

          <Link
            href="/contact"
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D9A441] px-4 py-2.5 text-sm font-bold text-black transition hover:bg-[#EDC36C]"
          >
            Contact Us
            <ArrowUpRight size={16} />
          </Link>

          {renderAccountMenu()}
        </div>

        {/* Mobile / Tablet */}
        <div className="flex items-center gap-2 xl:hidden">
          {renderAccountMenu(true)}

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg p-2 text-[#D9A441] hover:bg-white/10"
            aria-label={isOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="max-h-[75vh] overflow-y-auto border-t border-white/10 bg-[#080808] px-6 py-6 xl:hidden">
          <div className="flex flex-col gap-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => {
                  setIsOpen(false);
                  setIsAuthOpen(false);
                }}
                className={`w-fit text-sm font-medium transition hover:text-[#D9A441] ${
                  pathname === link.href
                    ? "text-[#D9A441]"
                    : "text-white/80"
                }`}
              >
                {link.name}
              </Link>
            ))}

            {renderChatLink(true)}

            <Link
              href="/contact"
              onClick={() => setIsOpen(false)}
              className="flex w-fit items-center gap-2 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-bold text-black"
            >
              Join Our Club
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
