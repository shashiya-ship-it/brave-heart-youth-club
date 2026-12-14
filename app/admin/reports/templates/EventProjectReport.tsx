
"use client";

import {
  Trophy,
  CalendarDays,
  MapPin,
  Users,
  Wallet,
  UserRound,
} from "lucide-react";

import type { ReportData } from "../lib/reportTypes";

type Props = {
  data: ReportData;
};

export default function EventProjectReport({ data }: Props) {
  const isSinhala = data.language === "si";
  const values = data.values || {};

  const formatMoney = (value?: string) => {
    if (!value?.trim() || !Number.isFinite(Number(value))) {
      return "—";
    }

    return `LKR ${Number(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const details = [
    {
      label: isSinhala ? "පැවැත්වූ දිනය" : "Event Date",
      value: values.eventDate,
      icon: CalendarDays,
    },
    {
      label: isSinhala ? "ස්ථානය" : "Venue",
      value: values.venue,
      icon: MapPin,
    },
    {
      label: isSinhala ? "සංවිධායකයන්" : "Organizers",
      value: values.organizers,
      icon: UserRound,
    },
    {
      label: isSinhala ? "සහභාගී වූ පිරිස" : "Participants",
      value: values.participants,
      icon: Users,
    },
    {
      label: isSinhala ? "මුළු වියදම" : "Total Cost",
      value: values.budget?.trim()
        ? formatMoney(values.budget)
        : "",
      icon: Wallet,
    },
  ];

  const sections = [
    {
      key: "description",
      title: "Event Description",
      titleSi: "වැඩසටහනේ විස්තරය",
    },
    {
      key: "results",
      title: "Results & Achievements",
      titleSi: "ප්‍රතිඵල සහ ජයග්‍රහණ",
    },
    {
      key: "feedback",
      title: "Feedback & Recommendations",
      titleSi: "අදහස් සහ නිර්දේශ",
    },
  ];

  return (
    <div className="space-y-5 text-gray-900">

      {/* Event Heading */}
      <div className="break-inside-avoid rounded-xl border border-[#D9A441]/60 bg-[#FFFCF5] p-5">
        <div className="flex items-center gap-3">
          <div className="shrink-0 rounded-xl bg-[#D9A441] p-3 text-black">
            <Trophy size={23} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-[#946713]">
              {isSinhala ? "වැඩසටහන / ව්‍යාපෘතිය" : "Event / Project"}
            </p>

            <h3 className="mt-1 break-words text-xl font-black text-gray-900">
              {values.eventName?.trim() || "—"}
            </h3>
          </div>
        </div>
      </div>

      {/* Event Details */}
      {details.some((item) => item.value?.trim()) && (
        <div className="grid grid-cols-2 gap-3">
          {details
            .filter((item) => item.value?.trim())
            .map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="min-w-0 break-inside-avoid rounded-xl border border-gray-300 bg-white p-4"
                >
                  <div className="flex items-center gap-2">
                    <Icon size={17} className="shrink-0 text-[#B8892E]" />

                    <p className="text-xs font-bold text-gray-600">
                      {item.label}
                    </p>
                  </div>

                  <p className="mt-2 break-words whitespace-pre-wrap text-sm font-semibold text-gray-900">
                    {item.value}
                  </p>
                </div>
              );
            })}
        </div>
      )}

      {/* Event Sections */}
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
