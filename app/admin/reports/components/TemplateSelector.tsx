
"use client";

import {
  FileText,
  CalendarDays,
  CalendarCheck,
  Wallet,
  Trophy,
  Users,
  Crown,
  UserPlus,
  ArrowRight,
} from "lucide-react";

import { reportTemplates } from "../lib/reportTemplates";
import type { ReportLanguage, ReportType } from "../lib/reportTypes";

type Props = {
  selected: ReportType | null;
  language: ReportLanguage;
  onSelect: (templateId: ReportType) => void;
};

const icons: Record<ReportType, React.ElementType> = {
  annual: FileText,
  monthly: CalendarDays,
  financial: Wallet,
  event: Trophy,
  membership: Users,
  leadership: Crown,
  monthly_meeting: CalendarCheck,
  membership_application: UserPlus,
};

const descriptionsSi: Record<ReportType, string> = {
  annual: "වසර පුරා සමාජයේ සිදුකළ ක්‍රියාකාරකම් සහ ලබාගත් ජයග්‍රහණ.",
  monthly: "මාසික ක්‍රියාකාරකම් සහ සාමාජික සහභාගීත්වය.",
  financial: "සමාජයේ ආදායම්, වියදම් සහ මූල්‍ය ශේෂය.",
  event: "සමාජයේ වැඩසටහන්, උත්සව සහ ව්‍යාපෘති පිළිබඳ විස්තර.",
  membership: "සමාජ සාමාජිකත්ව තොරතුරු සහ සාමාජික වෙනස්කම්.",
  leadership: "සමාජයේ නායකත්ව පත්කිරීම්, යෝජනා, ස්ථිර කිරීම් සහ තනතුරු වෙනස්වීම්.",
  monthly_meeting: "සමාජයේ මාසික රැස්වීම්, සාකච්ඡා, තීරණ සහ යෝජනා පිළිබඳ වාර්තාව.",
  membership_application: "නව සාමාජිකයන් ලියාපදිංචි කිරීම සඳහා භාවිතා කරන අයදුම්පත්‍රය.",
};

const descriptionsEn: Record<ReportType, string> = {
  annual: "Activities carried out and achievements gained by the club throughout the year.",
  monthly: "Monthly activities and member participation.",
  financial: "Club income, expenses and financial balance.",
  event: "Details of club programs, events and projects.",
  membership: "Club membership information and membership changes.",
  leadership: "Official leadership appointments, nominations, confirmations and position changes.",
  monthly_meeting: "Official record of monthly meetings, discussions, decisions and proposals.",
  membership_application: "Application form for registering new club members.",
};

export default function TemplateSelector({
  selected,
  language,
  onSelect,
}: Props) {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9A441]">
          Report Library
        </p>

        <h2 className="mt-2 text-2xl font-black text-[#F5F1E8]">
          {language === "si"
            ? "වාර්තා ආකෘතියක් තෝරන්න"
            : "Select a Report Template"}
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          {language === "si"
            ? "ඔබට අවශ්‍ය වාර්තා ආකෘතිය තෝරාගෙන අදාළ තොරතුරු ඇතුළත් කරන්න."
            : "Choose a report template and enter the relevant information."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {reportTemplates.map((template) => {
          const Icon = icons[template.id];
          const isSelected = selected === template.id;

          return (
            <button
              key={template.id}
              type="button"
              onClick={() => onSelect(template.id)}
              className={`group flex h-full flex-col rounded-2xl border p-6 text-left transition duration-300 ${
                isSelected
                  ? "border-[#D9A441] bg-[#D9A441]/10"
                  : "border-white/10 bg-[#111111] hover:-translate-y-1 hover:border-[#D9A441]/50 hover:bg-[#151515]"
              }`}
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#D9A441]/30 bg-[#D9A441]/10 text-[#D9A441]">
                  <Icon size={23} />
                </div>

                {isSelected && (
                  <span className="text-xs font-bold text-[#D9A441]">
                    {language === "si" ? "තෝරා ඇත" : "Selected"}
                  </span>
                )}
              </div>

              <h3 className="text-lg font-bold text-[#F5F1E8]">
                {language === "si"
                  ? template.titleSi
                  : template.title}
              </h3>

              <p className="mt-3 flex-1 text-sm leading-7 text-gray-400">
                {language === "si"
                  ? descriptionsSi[template.id]
                  : descriptionsEn[template.id]}
              </p>

              <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-4 text-sm font-bold text-[#D9A441] transition group-hover:gap-3">
                {language === "si"
                  ? "මෙම ආකෘතිය භාවිතා කරන්න"
                  : "Use This Template"}
                <ArrowRight size={16} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
