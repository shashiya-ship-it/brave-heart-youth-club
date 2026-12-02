
"use client";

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
} from "lucide-react";

const menuItems = [
  { name: "Our Products", href: "/admin", icon: LayoutDashboard },
  { name: "Members", href: "/admin/members", icon: Users },
  { name: "Activities", href: "/admin/activities", icon: Activity },
  { name: "Events", href: "/admin/events", icon: CalendarDays },
  { name: "Gallery", href: "/admin/gallery", icon: Images },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Messages", href: "/admin/messages", icon: MessageSquare },
  { name: "Contact Settings", href: "/admin/contact", icon: Contact },
  { name: "Finance", href: "/admin/finance", icon: Wallet },
];

type AdminSidebarProps = {
  onLogout: () => void;
};

export default function AdminSidebar({ onLogout }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/10 bg-[#101010] p-7 lg:block">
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
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                isActive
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

      <div className="absolute bottom-24 left-7 right-7">
        <div className="mb-5 border-t border-white/10" />

        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl border border-[#D9A441]/20 bg-[#D9A441]/5 px-4 py-3 text-sm font-semibold text-[#D9A441] transition hover:bg-[#D9A441] hover:text-black"
        >
          <ArrowLeft size={18} />
          Back to Website
          <Globe size={15} className="ml-auto opacity-60" />
        </Link>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="absolute bottom-8 flex items-center gap-3 text-sm text-gray-400 transition hover:text-red-400"
      >
        <LogOut size={18} />
        Sign Out
      </button>
    </aside>
  );
}
