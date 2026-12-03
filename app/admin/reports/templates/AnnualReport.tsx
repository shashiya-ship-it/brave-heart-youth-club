
"use client";

import type { ReportData } from "../lib/reportTypes";

type Props = {
  data: ReportData;
};

export default function AnnualReport({ data }: Props) {
  const isSinhala = data.language === "si";

  const sections = [
    {
      key: "highlights",
      title: "Executive Summary",
      titleSi: "විධායක සාරාංශය",
    },
    {
      key: "achievements",
      title: "Achievements & Activities",
      titleSi: "ජයග්‍රහණ සහ ක්‍රියාකාරකම්",
    },
    {
      key: "challenges",
      title: "Challenges & Lessons",
      titleSi: "අභියෝග සහ ඉගෙනගත් පාඩම්",
    },
    {
      key: "goals",
      title: "Future Goals",
      titleSi: "ඉදිරි අරමුණු",
    },
    {
      key: "acknowledgements",
      title: "Acknowledgements",
      titleSi: "ස්තුතිය",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Membership Summary */}
      <div className="rounded-xl border border-[#D9A441]/30 bg-[#FFFBF0] p-4">

        <h3 className="font-bold text-[#9A6B13]">
          {isSinhala ? "සාමාජිකත්ව සාරාංශය" : "Membership Summary"}
        </h3>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            {
              label: isSinhala ? "ආරම්භක" : "Opening",
              value: data.values.openingMembers,
            },
            {
              label: isSinhala ? "නව" : "New",
              value: data.values.newMembers,
            },
            {
              label: isSinhala ? "අවසාන" : "Closing",
              value: data.values.closingMembers,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-gray-200 bg-white p-3"
            >
              <p className="text-xs font-medium text-gray-600">
                {item.label}
              </p>

              <p className="mt-1 text-xl font-black text-gray-900">
                {item.value || "—"}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Annual Financial Summary */}
      <div className="rounded-xl border border-gray-200 bg-[#FAFAFA] p-4">

        <h3 className="font-bold text-[#9A6B13]">
          {isSinhala
            ? "වාර්ෂික මූල්‍ය සාරාංශය"
            : "Annual Financial Summary"}
        </h3>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              label: isSinhala ? "ආදායම" : "Income",
              value: data.values.income,
            },
            {
              label: isSinhala ? "වියදම" : "Expenses",
              value: data.values.expenses,
            },
            {
              label: isSinhala ? "ශේෂය" : "Balance",
              value: data.values.balance,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-gray-200 bg-white p-3"
            >
              <p className="text-xs font-medium text-gray-600">
                {item.label}
              </p>

              <p className="mt-1 font-bold text-gray-900">
                {item.value
                  ? `LKR ${Number(item.value).toLocaleString()}`
                  : "—"}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Report Sections */}
      {sections.map((section) => {
        const value = data.values[section.key];

        if (!value?.trim()) return null;

        return (
          <div
            key={section.key}
            className="rounded-xl border border-gray-200 bg-white p-4"
          >
            <h3 className="mb-3 font-bold text-[#9A6B13]">
              {isSinhala ? section.titleSi : section.title}
            </h3>

            <p className="whitespace-pre-wrap text-sm leading-7 text-gray-800">
              {value}
            </p>
          </div>
        );
      })}

    </div>
  );
}
