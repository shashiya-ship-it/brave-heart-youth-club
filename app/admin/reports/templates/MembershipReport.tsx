
"use client";

import {
  Users,
  UserCheck,
  UserPlus,
  UserMinus,
  TrendingUp,
} from "lucide-react";

import type { ReportData } from "../lib/reportTypes";

type Props = {
  data: ReportData;
};

export default function MembershipReport({ data }: Props) {
  const isSinhala = data.language === "si";

  const stats = [
    {
      key: "totalMembers",
      label: isSinhala ? "මුළු සාමාජිකයන්" : "Total Members",
      icon: Users,
    },
    {
      key: "activeMembers",
      label: isSinhala ? "සක්‍රීය සාමාජිකයන්" : "Active Members",
      icon: UserCheck,
    },
    {
      key: "newMembers",
      label: isSinhala ? "නව සාමාජිකයන්" : "New Members",
      icon: UserPlus,
    },
    {
      key: "resignedMembers",
      label: isSinhala ? "ඉවත් වූ සාමාජිකයන්" : "Resigned Members",
      icon: UserMinus,
    },
  ];

  const sections = [
    {
      key: "memberActivities",
      title: "Member Participation",
      titleSi: "සාමාජික සහභාගීත්වය",
    },
    {
      key: "recommendations",
      title: "Recommendations",
      titleSi: "නිර්දේශ",
    },
  ];

  const total = Number(data.values.totalMembers);
  const active = Number(data.values.activeMembers);

  const activityRate =
    total > 0 ? Math.min(100, (active / total) * 100) : 0;

  return (
    <div className="space-y-5 text-gray-900">
      <div className="grid grid-cols-2 gap-3">
        {stats.map((item) => {
          const Icon = item.icon;
          const value = data.values[item.key];

          return (
            <div
              key={item.key}
              className="break-inside-avoid rounded-xl border border-[#D9A441]/40 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-gray-600">
                  {item.label}
                </p>

                <Icon size={18} className="shrink-0 text-[#B88624]" />
              </div>

              <p className="mt-3 text-2xl font-black text-gray-900">
                {value || "—"}
              </p>
            </div>
          );
        })}
      </div>

      {data.values.totalMembers && data.values.activeMembers && (
        <div className="break-inside-avoid rounded-xl border border-[#D9A441]/50 bg-[#FFF9EA] p-5">
          <div className="flex items-center gap-2 text-[#9A6B12]">
            <TrendingUp size={18} />

            <h3 className="font-bold">
              {isSinhala ? "සාමාජික සක්‍රීයත්වය" : "Member Activity Rate"}
            </h3>
          </div>

          <p className="mt-3 text-3xl font-black text-gray-900">
            {total > 0 ? `${activityRate.toFixed(1)}%` : "—"}
          </p>

          <p className="mt-1 text-xs leading-5 text-gray-600">
            {isSinhala
              ? "මුළු සාමාජිකයන්ගෙන් සක්‍රීය සාමාජිකයන්ගේ ප්‍රතිශතය"
              : "Percentage of active members among total members"}
          </p>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-[#D9A441]"
              style={{ width: `${activityRate}%` }}
            />
          </div>
        </div>
      )}

      {sections.map((section) => {
        const value = data.values[section.key];

        if (!value?.trim()) return null;

        return (
          <section
            key={section.key}
            className="break-inside-avoid rounded-xl border border-[#D9A441]/40 bg-white p-5"
          >
            <h3 className="mb-3 border-b border-[#D9A441]/30 pb-2 font-bold text-[#9A6B12]">
              {isSinhala ? section.titleSi : section.title}
            </h3>

            <p className="whitespace-pre-wrap text-sm leading-7 text-gray-800">
              {value}
            </p>
          </section>
        );
      })}
    </div>
  );
}
