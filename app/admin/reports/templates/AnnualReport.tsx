
"use client";

import type { ReportData } from "../lib/reportTypes";

type Props = {
  data: ReportData;
};

export default function AnnualReport({ data }: Props) {
  const isSinhala = data.language === "si";
  const values = data.values || {};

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

  const formatMoney = (value?: string) => {
    if (!value?.trim() || !Number.isFinite(Number(value))) {
      return "—";
    }

    return `LKR ${Number(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const summaryGroups = [
    {
      title: isSinhala ? "සාමාජිකත්ව සාරාංශය" : "Membership Summary",
      items: [
        {
          label: isSinhala ? "ආරම්භක" : "Opening",
          value: values.openingMembers || "—",
        },
        {
          label: isSinhala ? "නව" : "New",
          value: values.newMembers || "—",
        },
        {
          label: isSinhala ? "අවසාන" : "Closing",
          value: values.closingMembers || "—",
        },
      ],
    },
    {
      title: isSinhala
        ? "වාර්ෂික මූල්‍ය සාරාංශය"
        : "Annual Financial Summary",
      items: [
        {
          label: isSinhala ? "ආදායම" : "Income",
          value: formatMoney(values.income),
        },
        {
          label: isSinhala ? "වියදම" : "Expenses",
          value: formatMoney(values.expenses),
        },
        {
          label: isSinhala ? "ශේෂය" : "Balance",
          value: formatMoney(values.balance),
        },
      ],
    },
  ];

  return (
    <div className="space-y-5 text-gray-900">

      {/* Summary Groups */}
      {summaryGroups.map((group) => (
        <section
          key={group.title}
          className="break-inside-avoid rounded-xl border border-[#D9A441]/50 bg-white p-4"
        >
          <h3 className="mb-4 border-b border-gray-200 pb-2 font-bold text-[#946713]">
            {group.title}
          </h3>

          <div className="grid grid-cols-3 gap-3">
            {group.items.map((item) => (
              <div
                key={item.label}
                className="min-w-0 rounded-lg border border-gray-300 bg-white p-3"
              >
                <p className="text-xs font-semibold text-gray-600">
                  {item.label}
                </p>

                <p className="mt-2 break-words text-base font-black text-gray-900">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Report Sections */}
      {sections.map((section) => {
        const value = values[section.key];

        if (!value?.trim()) return null;

        return (
          <section
            key={section.key}
            className="break-inside-avoid rounded-xl border border-gray-300 bg-white p-4"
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
