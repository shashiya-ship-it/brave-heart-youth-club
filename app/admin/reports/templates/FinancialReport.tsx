
"use client";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Scale,
  ReceiptText,
} from "lucide-react";

import type { ReportData } from "../lib/reportTypes";

type Props = {
  data: ReportData;
};

export default function FinancialReport({ data }: Props) {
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

  const income = Number(values.income || 0);
  const expenses = Number(values.expenses || 0);
  const openingBalance = Number(values.openingBalance || 0);

  const closingBalance = values.closingBalance?.trim()
    ? Number(values.closingBalance)
    : openingBalance + income - expenses;

  const stats = [
    {
      label: isSinhala ? "ආරම්භක ශේෂය" : "Opening Balance",
      value: formatMoney(values.openingBalance),
      icon: Wallet,
    },
    {
      label: isSinhala ? "මුළු ආදායම" : "Total Income",
      value: formatMoney(values.income),
      icon: TrendingUp,
    },
    {
      label: isSinhala ? "මුළු වියදම" : "Total Expenses",
      value: formatMoney(values.expenses),
      icon: TrendingDown,
    },
    {
      label: isSinhala ? "අවසාන ශේෂය" : "Closing Balance",
      value: formatMoney(
        values.closingBalance?.trim()
          ? values.closingBalance
          : String(closingBalance)
      ),
      icon: Scale,
    },
  ];

  const sections = [
    {
      key: "incomeDetails",
      title: "Income Details",
      titleSi: "ආදායම් විස්තර",
    },
    {
      key: "expenseDetails",
      title: "Expense Details",
      titleSi: "වියදම් විස්තර",
    },
    {
      key: "preparedBy",
      title: "Prepared / Checked By",
      titleSi: "සකස් කළේ / පරීක්ෂා කළේ",
    },
  ];

  return (
    <div className="space-y-6 text-gray-900">

      {/* Financial Statistics */}
      <div className="grid grid-cols-2 gap-3">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="min-w-0 rounded-xl border border-gray-300 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-gray-600">
                  {item.label}
                </p>

                <Icon
                  size={19}
                  className="shrink-0 text-[#B8892E]"
                />
              </div>

              <p className="mt-3 break-words text-lg font-black text-gray-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Financial Summary */}
      <div className="rounded-xl border border-[#D9A441] bg-[#FFFCF5] p-5">

        <h3 className="mb-4 flex items-center gap-2 font-bold text-[#946713]">
          <ReceiptText size={18} />
          {isSinhala ? "මූල්‍ය සාරාංශය" : "Financial Summary"}
        </h3>

        <div className="space-y-3 text-sm">

          <div className="flex justify-between gap-3 text-gray-700">
            <span>
              {isSinhala ? "ආරම්භක ශේෂය" : "Opening Balance"}
            </span>

            <span className="font-semibold">
              {formatMoney(values.openingBalance)}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-green-700">
            <span>
              {isSinhala ? "එකතු කළ ආදායම" : "Add: Income"}
            </span>

            <span className="font-semibold">
              + {formatMoney(values.income)}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-red-700">
            <span>
              {isSinhala ? "අඩු කළ වියදම්" : "Less: Expenses"}
            </span>

            <span className="font-semibold">
              − {formatMoney(values.expenses)}
            </span>
          </div>

          <div className="border-t border-[#D9A441]/50 pt-3">
            <div className="flex justify-between gap-3 font-black text-gray-900">
              <span>
                {isSinhala ? "අවසාන ශේෂය" : "Closing Balance"}
              </span>

              <span>
                {formatMoney(
                  values.closingBalance?.trim()
                    ? values.closingBalance
                    : String(closingBalance)
                )}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Additional Details */}
      {sections.map((section) => {
        const value = values[section.key];

        if (!value?.trim()) return null;

        return (
          <section
            key={section.key}
            className="rounded-xl border border-gray-300 bg-white p-5"
          >
            <h3 className="mb-3 font-bold text-[#946713]">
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
