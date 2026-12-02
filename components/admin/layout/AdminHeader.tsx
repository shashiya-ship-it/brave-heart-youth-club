"use client";

import { Bell, Menu } from "lucide-react";

type AdminHeaderProps = {
  email: string;
};

export default function AdminHeader({ email }: AdminHeaderProps) {
  return (
    <header className="flex min-h-20 items-center justify-between border-b border-white/10 bg-[#080808] px-6 lg:px-10">
      <div>
        <h1 className="text-xl font-bold text-white">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-xs text-gray-500">
          Manage your youth club
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          className="rounded-full border border-white/10 p-2 text-gray-400 transition hover:border-[#D9A441]/40 hover:text-[#D9A441]"
          aria-label="Notifications"
        >
          <Bell size={19} />
        </button>

        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-white">
            Administrator
          </p>
          <p className="text-xs text-gray-500">{email}</p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D9A441]/40 bg-[#D9A441]/10 font-bold text-[#D9A441]">
          A
        </div>
      </div>
    </header>
  );
}