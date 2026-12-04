
"use client";

import {
  CalendarDays,
  ClipboardCheck,
  Users,
  TrendingUp,
} from "lucide-react";

import type { AttendanceStatsData } from "../lib/attendanceTypes";

type Props = {
  stats: AttendanceStatsData;
};

export default function AttendanceStats({ stats }: Props) {
  const cards = [
    {
      label: "Total Events",
      value: stats.totalEvents,
      description: "All recorded attendance events",
      icon: CalendarDays,
      color: "text-[#D9A441]",
      border: "border-[#D9A441]/20",
    },
    {
      label: "This Month",
      value: stats.thisMonthEvents,
      description: "Events held this month",
      icon: ClipboardCheck,
      color: "text-blue-400",
      border: "border-blue-500/20",
    },
    {
      label: "Total Present",
      value: stats.totalPresent,
      description: "Recorded member attendance",
      icon: Users,
      color: "text-green-400",
      border: "border-green-500/20",
    },
    {
      label: "Average Attendance",
      value: `${stats.averageAttendance}%`,
      description: "Overall attendance rate",
      icon: TrendingUp,
      color: "text-purple-400",
      border: "border-purple-500/20",
    },
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.label}
            className={`rounded-2xl border ${card.border} bg-[#111111] p-6 transition hover:-translate-y-1 hover:bg-[#151515]`}
          >
            <div className="mb-5 flex items-center justify-between">
              <Icon size={25} className={card.color} />

              <span className="rounded-lg bg-white/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                Attendance
              </span>
            </div>

            <p className="text-sm text-gray-400">
              {card.label}
            </p>

            <p className="mt-2 text-3xl font-black text-[#F5F1E8]">
              {card.value}
            </p>

            <p className="mt-2 text-xs text-gray-500">
              {card.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
