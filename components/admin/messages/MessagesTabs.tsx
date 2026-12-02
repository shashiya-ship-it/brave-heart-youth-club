
"use client";

import {
  AlertTriangle,
  MessageCircle,
  MessageSquare,
} from "lucide-react";

export type Tab = "announcements" | "chat" | "whatsapp";

type MessagesTabsProps = {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
};

const tabs = [
  {
    id: "announcements" as Tab,
    label: "Emergency Announcements",
    icon: AlertTriangle,
  },
  {
    id: "chat" as Tab,
    label: "Members Chat",
    icon: MessageCircle,
  },
  {
    id: "whatsapp" as Tab,
    label: "WhatsApp Updates",
    icon: MessageSquare,
  },
];

export default function MessagesTabs({
  activeTab,
  onTabChange,
}: MessagesTabsProps) {
  return (
    <div className="mb-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
      {tabs.map((tab) => {
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
              activeTab === tab.id
                ? "bg-[#D9A441] text-black"
                : "border border-white/10 text-gray-400 hover:border-[#D9A441]/50 hover:text-[#D9A441]"
            }`}
          >
            <Icon size={17} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
