
"use client";

import {
  CalendarDays,
  Users,
  ClipboardList,
  Target,
} from "lucide-react";

import type { ReportData } from "../lib/reportTypes";

type Props = {
  data: ReportData;
};

export default function MonthlyActivityReport({ data }: Props) {
  const isSinhala = data.language === "si";

  const stats = [
    {
      label: isSinhala ? "මාසය" : "Month",
      value: data.values.month,
      icon: CalendarDays,
    },
    {
      label: isSinhala ? "රැස්වීම්" : "Meetings Held",
      value: data.values.meetingCount,
      icon: ClipboardList,
    },
    {
      label: isSinhala ? "ක්‍රියාකාරකම්" : "Activities Held",
      value: data.values.activityCount,
      icon: Target,
    },
    {
      label: isSinhala ? "සහභාගී වූ පිරිස" : "Participants",
      value: data.values.participants,
      icon: Users,
    },
  ];

  const sections = [
    {
      key: "activities",
      title: "Activities Description",
      titleSi: "ක්‍රියාකාරකම් විස්තරය",
    },
    {
      key: "outcomes",
      title: "Results & Outcomes",
      titleSi: "ප්‍රතිඵල සහ සාර්ථකත්වය",
    },
    {
      key: "notes",
      title: "Additional Notes",
      titleSi: "අමතර සටහන්",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-black/20 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/45">{item.label}</span>
                <Icon size={17} className="text-[#D9A441]" />
              </div>

              <p className="mt-3 break-words text-xl font-black text-[#F5F1E8]">
                {item.value || "—"}
              </p>
            </div>
          );
        })}
      </div>

      {sections.map((section) => {
        const value = data.values[section.key];

        if (!value?.trim()) return null;

        return (
          <section
            key={section.key}
            className="rounded-xl border border-white/10 bg-black/20 p-5"
          >
            <h3 className="mb-3 font-bold text-[#D9A441]">
              {isSinhala ? section.titleSi : section.title}
            </h3>

            <p className="whitespace-pre-wrap text-sm leading-7 text-white/65">
              {value}
            </p>
          </section>
        );
      })}
    </div>
  );
}
