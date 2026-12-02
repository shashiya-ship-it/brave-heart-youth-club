
"use client";

import {
  AlertTriangle,
  MessageCircle,
  Bookmark,
  MessageSquare,
} from "lucide-react";

type MessagesStatsProps = {
  announcementsCount: number;
  messagesCount: number;
  pinnedCount: number;
  updatesCount: number;
};

export default function MessagesStats({
  announcementsCount,
  messagesCount,
  pinnedCount,
  updatesCount,
}: MessagesStatsProps) {
  const stats = [
    {
      label: "Announcements",
      count: announcementsCount,
      icon: AlertTriangle,
    },
    {
      label: "Chat Messages",
      count: messagesCount,
      icon: MessageCircle,
    },
    {
      label: "Pinned Messages",
      count: pinnedCount,
      icon: Bookmark,
    },
    {
      label: "WhatsApp Updates",
      count: updatesCount,
      icon: MessageSquare,
    },
  ];

  return (
    <div className="mb-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/10 bg-[#111111] p-6"
          >
            <Icon className="mb-4 text-[#D9A441]" size={24} />
            <p className="text-sm text-gray-400">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold text-[#F5F1E8]">
              {stat.count}
            </p>
          </div>
        );
      })}
    </div>
  );
}
