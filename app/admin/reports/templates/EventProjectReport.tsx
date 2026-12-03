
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

  const formatMoney = (value?: string) => {
    if (!value || !Number.isFinite(Number(value))) return "—";

    return `LKR ${Number(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const details = [
    {
      label: isSinhala ? "පැවැත්වූ දිනය" : "Event Date",
      value: data.values.eventDate,
      icon: CalendarDays,
    },
    {
      label: isSinhala ? "ස්ථානය" : "Venue",
      value: data.values.venue,
      icon: MapPin,
    },
    {
      label: isSinhala ? "සංවිධායකයන්" : "Organizers",
      value: data.values.organizers,
      icon: UserRound,
    },
    {
      label: isSinhala ? "සහභාගී වූ පිරිස" : "Participants",
      value: data.values.participants,
      icon: Users,
    },
    {
      label: isSinhala ? "මුළු වියදම" : "Total Cost",
      value: data.values.budget
        ? formatMoney(data.values.budget)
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
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#D9A441]/25 bg-gradient-to-br from-[#D9A441]/10 to-transparent p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#D9A441] p-3 text-black">
            <Trophy size={23} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-[#D9A441]">
              {isSinhala ? "වැඩසටහන / ව්‍යාපෘතිය" : "Event / Project"}
            </p>

            <h3 className="mt-1 break-words text-xl font-black text-[#F5F1E8]">
              {data.values.eventName || "—"}
            </h3>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {details
          .filter((item) => item.value?.trim())
          .map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-4"
              >
                <div className="rounded-lg bg-[#D9A441]/10 p-2 text-[#D9A441]">
                  <Icon size={18} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-white/40">{item.label}</p>
                  <p className="mt-1 break-words text-sm font-semibold text-[#F5F1E8]">
                    {item.value}
                  </p>
                </div>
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
