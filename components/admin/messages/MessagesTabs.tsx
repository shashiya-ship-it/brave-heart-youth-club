
"use client";

import {
  AlertTriangle,
  MessageCircle,
  MessageSquare,
  Sparkles,
} from "lucide-react";

export type Tab =
  | "announcements"
  | "chat"
  | "whatsapp"
  | "ai";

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
  {
    id: "ai" as Tab,
    label: "AI Assistant",
    icon: Sparkles,
  },
];

export default function MessagesTabs({
  activeTab,
  onTabChange,
}: MessagesTabsProps) {
  return (
    <div className="mb-8 overflow-x-auto border-b border-white/10 pb-4">
      <div className="grid min-w-[760px] grid-cols-4 gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl px-3 py-3 text-center text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-[#D9A441] text-black shadow-lg shadow-[#D9A441]/10"
                  : "border border-white/10 text-gray-400 hover:border-[#D9A441]/50 hover:bg-[#D9A441]/5 hover:text-[#D9A441]"
              }`}
            >
              <Icon size={17} className="shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
