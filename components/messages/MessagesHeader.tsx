"use client";

import Link from "next/link";
import { ArrowLeft, Bell, MessageCircle, MessageSquare } from "lucide-react";

import type { MessageTab } from "./types";

type Props = {
  activeTab: MessageTab;
};

const titles = {
  announcements: {
    title: "Emergency Announcements",
    description: "Important news and announcements from your club.",
    icon: Bell,
  },
  chat: {
    title: "Members Chat",
    description: "Stay connected with your club members.",
    icon: MessageCircle,
  },
  whatsapp: {
    title: "WhatsApp Updates",
    description: "Latest updates and information from your club.",
    icon: MessageSquare,
  },
};

export default function MessagesHeader({ activeTab }: Props) {
  const current = titles[activeTab];
  const Icon = current.icon;

  return (
    <>
      <Link
        href="/"
        className="mb-5 inline-flex shrink-0 items-center gap-2 text-sm text-gray-400 transition hover:text-[#D9A441]"
      >
        <ArrowLeft size={17} />
        Back to Home
      </Link>

      <div className="mb-5 flex shrink-0 flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-[#D9A441]">
            BRAVE HEART YOUTH CLUB
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            {current.title}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {current.description}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-4 py-2 text-xs font-semibold text-green-400">
          <Icon size={16} />
          Club Updates
        </div>
      </div>
    </>
  );
}