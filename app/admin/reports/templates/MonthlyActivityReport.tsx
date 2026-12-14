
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
  const values = data.values || {};

  const stats = [
    {
      label: isSinhala ? "මාසය" : "Month",
      value: values.month,
      icon: CalendarDays,
    },
    {
      label: isSinhala ? "රැස්වීම්" : "Meetings Held",
      value: values.meetingCount,
      icon: ClipboardList,
    },
    {
      label: isSinhala ? "ක්‍රියාකාරකම්" : "Activities Held",
      value: values.activityCount,
      icon: Target,
    },
    {
      label: isSinhala ? "සහභාගී වූ පිරිස" : "Participants",
      value: values.participants,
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
    <div className="space-y-5 text-gray-900">

      {/* Monthly Statistics */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="min-w-0 break-inside-avoid rounded-xl border border-gray-300 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gray-600">
                  {item.label}
                </span>

                <Icon
                  size={18}
                  className="shrink-0 text-[#B8892E]"
                />
              </div>

              <p className="mt-3 break-words text-xl font-black text-gray-900">
                {item.value?.trim() || "—"}
              </p>
            </div>
          );
        })}
      </div>

      {/* Activity Details */}
      {sections.map((section) => {
        const value = values[section.key];

        if (!value?.trim()) return null;

        return (
          <section
            key={section.key}
            className="break-inside-avoid rounded-xl border border-gray-300 bg-white p-5"
          >
            <h3 className="mb-3 border-b border-gray-200 pb-2 font-bold text-[#946713]">
              {isSinhala ? section.titleSi : section.title}
            </h3>

            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-800">
              {value}
            </p>
          </section>
        );
      })}

    </div>
  );
}
