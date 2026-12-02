"use client";

import {
  Bell,
  MessageCircle,
  MessageSquare,
} from "lucide-react";

import type { MessageTab } from "./types";

type Props = {
  activeTab: MessageTab;
  onChange: (tab: MessageTab) => void;
  announcementCount: number;
  chatCount: number;
  whatsappCount: number;
};

export default function MessageTabs({
  activeTab,
  onChange,
  announcementCount,
  chatCount,
  whatsappCount,
}: Props) {
  const tabs = [
    {
      id: "announcements" as const,
      label: "Emergency Announcements",
      icon: Bell,
      count: announcementCount,
    },
    {
      id: "chat" as const,
      label: "Members Chat",
      icon: MessageCircle,
      count: chatCount,
    },
    {
      id: "whatsapp" as const,
      label: "WhatsApp Updates",
      icon: MessageSquare,
      count: whatsappCount,
    },
  ];

  return (
    <div className="mb-5 flex shrink-0 gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-[#111111] p-2">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const selected = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
              selected
                ? "bg-[#D9A441] text-black"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon size={17} />
            {tab.label}

            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                selected
                  ? "bg-black/10 text-black"
                  : "bg-white/10 text-gray-300"
              }`}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}