
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Images,
  MessageSquare,
  Wallet,
  LogOut,
  ArrowLeft,
  Globe,
  Activity,
  CalendarDays,
  ShoppingCart,
  Contact,
  Menu,
  X,
  MessageCircle,
  Sparkles,
  FileText,
  ClipboardCheck,
} from "lucide-react";

const menuItems = [
  { name: "Our Products", href: "/admin", icon: LayoutDashboard },
  { name: "Members", href: "/admin/members", icon: Users },
  { name: "Activities", href: "/admin/activities", icon: Activity },
  { name: "Events", href: "/admin/events", icon: CalendarDays },
  { name: "Attendance", href: "/admin/attendance", icon: ClipboardCheck },
  { name: "Gallery", href: "/admin/gallery", icon: Images },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Messages", href: "/admin/messages", icon: MessageSquare },
  {
    name: "WhatsApp Announcements",
    href: "/admin/whatsapp",
    icon: MessageCircle,
  },
  {
    name: "Reports",
    href: "/admin/reports",
    icon: FileText,
  },
  { name: "Contact Settings", href: "/admin/contact", icon: Contact },
  { name: "Finance", href: "/admin/finance", icon: Wallet },
];

type AdminSidebarProps = {
  onLogout: () => void;
};

export default function AdminSidebar({ onLogout }: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(href);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <aside className="fixed left-0 top-0 hidden h-screen w-64 overflow-y-auto border-r border-white/10 bg-[#101010] p-7 lg:block">
        <Link href="/" className="text-xl font-bold tracking-wider text-[#D9A441]">
          BRAVE HEART
          <span className="mt-1 block text-xs font-normal tracking-[0.2em] text-gray-500">
            YOUTH CLUB
          </span>
        </Link>

        <p className="mb-4 mt-12 text-xs tracking-widest text-gray-600">
          MANAGEMENT
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                  isActive(item.href)
                    ? "border border-[#D9A441]/20 bg-[#D9A441]/10 text-[#D9A441]"
                    : "text-gray-400 hover:bg-white/5 hover:text-[#D9A441]"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="mt-10 border-t border-white/10 pt-5">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 px-4 py-3 text-sm font-semibold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black"
          >
            <ArrowLeft size={18} />
            Back to Website
            <Globe size={15} className="ml-auto opacity-60" />
          </Link>

          <button
            type="button"
            onClick={onLogout}
            className="mt-6 flex items-center gap-3 text-sm text-gray-400 transition hover:text-red-400"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="relative z-50 border-b border-white/10 bg-[#101010] lg:hidden">
        <div className="flex items-center justify-between px-5 py-4">
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="text-lg font-bold tracking-wider text-[#D9A441]"
          >
            BRAVE HEART
            <span className="mt-0.5 block text-[10px] font-normal tracking-[0.2em] text-gray-500">
              YOUTH CLUB • MANAGEMENT
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9A441]/30 bg-[#D9A441]/10 text-[#D9A441]"
          >
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="max-h-[75vh] overflow-y-auto border-t border-white/10 bg-[#101010] px-4 pb-5 pt-4">
            <p className="mb-3 px-2 text-[11px] font-semibold tracking-[0.2em] text-gray-500">
              MANAGEMENT MENU
            </p>

            <nav className="grid grid-cols-2 gap-2">
              {menuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className={`flex min-h-12 items-center gap-2 rounded-xl border px-3 py-3 text-sm transition ${
                      isActive(item.href)
                        ? "border-[#D9A441]/30 bg-[#D9A441]/10 text-[#D9A441]"
                        : "border-white/5 bg-white/[0.03] text-gray-400 hover:border-[#D9A441]/20 hover:text-[#D9A441]"
                    }`}
                  >
                    <Icon size={17} className="shrink-0" />
                    <span className="leading-tight">{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="flex items-center gap-3 rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 px-4 py-3 text-sm font-semibold text-[#D9A441]"
              >
                <ArrowLeft size={18} />
                Back to Website
                <Globe size={16} className="ml-auto" />
              </Link>

              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 transition hover:bg-red-500/10 hover:text-red-400"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
